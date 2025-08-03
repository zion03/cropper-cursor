// Cup Designer MVP - Main JavaScript File
class CupDesigner {
    constructor() {
        this.canvas = null;
        this.previewCanvas = null;
        this.printCanvas = null;
        this.currentZoom = 1;
        this.isTwoSided = false;
        this.cupHeight = 12; // cm
        this.cupDiameter = 8; // cm
        this.bleedArea = 0.5; // cm
        this.dpi = 300; // Print resolution
        
        this.init();
    }

    init() {
        this.setupCanvas();
        this.setupEventListeners();
        this.setupCupPreview();
        this.hideUploadArea();
    }

    setupCanvas() {
        // Main design canvas
        this.canvas = new fabric.Canvas('designCanvas', {
            width: 600,
            height: 400,
            backgroundColor: '#ffffff'
        });

        // Cup preview canvas
        this.previewCanvas = document.getElementById('cupPreview');
        this.previewCtx = this.previewCanvas.getContext('2d');

        // Print canvas
        this.printCanvas = document.getElementById('printCanvas');
        this.printCtx = this.printCanvas.getContext('2d');

        // Set up canvas events
        this.canvas.on('object:modified', () => this.updateCupPreview());
        this.canvas.on('object:added', () => this.updateCupPreview());
        this.canvas.on('object:removed', () => this.updateCupPreview());
    }

    setupEventListeners() {
        // File upload
        const uploadArea = document.getElementById('uploadArea');
        const imageUpload = document.getElementById('imageUpload');

        uploadArea.addEventListener('click', () => imageUpload.click());
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#764ba2';
        });
        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#667eea';
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#667eea';
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.loadImage(files[0]);
            }
        });

        imageUpload.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.loadImage(e.target.files[0]);
            }
        });

        // Text tools
        document.getElementById('addTextBtn').addEventListener('click', () => {
            this.addText();
        });

        // Top controls
        document.getElementById('zoomIn').addEventListener('click', () => this.zoom(1.2));
        document.getElementById('zoomOut').addEventListener('click', () => this.zoom(0.8));
        document.getElementById('rotateLeft').addEventListener('click', () => this.rotateSelected(-15));
        document.getElementById('rotateRight').addEventListener('click', () => this.rotateSelected(15));

        // Position controls
        document.getElementById('singleSide').addEventListener('click', () => {
            this.setPositionMode(false);
        });
        document.getElementById('twoSides').addEventListener('click', () => {
            this.setPositionMode(true);
        });

        // Dimension controls
        document.getElementById('cupHeight').addEventListener('change', (e) => {
            this.cupHeight = parseFloat(e.target.value);
            this.updateCupPreview();
        });
        document.getElementById('cupDiameter').addEventListener('change', (e) => {
            this.cupDiameter = parseFloat(e.target.value);
            this.updateCupPreview();
        });

        // Action buttons
        document.getElementById('createCup').addEventListener('click', () => {
            this.showPrintModal();
        });
        document.getElementById('downloadTemplate').addEventListener('click', () => {
            this.downloadTemplate();
        });
        document.getElementById('backBtn').addEventListener('click', () => {
            this.resetDesign();
        });

        // Modal controls
        document.getElementById('downloadPrint').addEventListener('click', () => {
            this.downloadHighResTemplate();
        });
        document.getElementById('printNow').addEventListener('click', () => {
            this.printTemplate();
        });

        // Close modal
        document.querySelector('.close').addEventListener('click', () => {
            document.getElementById('printModal').style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            const modal = document.getElementById('printModal');
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

    loadImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            fabric.Image.fromURL(e.target.result, (img) => {
                // Scale image to fit canvas
                const canvasWidth = this.canvas.getWidth();
                const canvasHeight = this.canvas.getHeight();
                const scale = Math.min(
                    canvasWidth / img.width * 0.8,
                    canvasHeight / img.height * 0.8
                );

                img.scale(scale);
                img.set({
                    left: (canvasWidth - img.width * scale) / 2,
                    top: (canvasHeight - img.height * scale) / 2,
                    selectable: true,
                    hasControls: true,
                    hasBorders: true
                });

                this.canvas.add(img);
                this.canvas.setActiveObject(img);
                this.hideUploadArea();
                this.updateCupPreview();
            });
        };
        reader.readAsDataURL(file);
    }

    addText() {
        const textInput = document.getElementById('textInput');
        const fontSize = document.getElementById('fontSize').value;
        const textColor = document.getElementById('textColor').value;
        
        if (textInput.value.trim()) {
            const text = new fabric.Text(textInput.value, {
                left: 100,
                top: 100,
                fontSize: parseInt(fontSize),
                fill: textColor,
                selectable: true,
                hasControls: true,
                hasBorders: true
            });

            this.canvas.add(text);
            this.canvas.setActiveObject(text);
            textInput.value = '';
            this.updateCupPreview();
        }
    }

    zoom(factor) {
        this.currentZoom *= factor;
        this.currentZoom = Math.max(0.1, Math.min(5, this.currentZoom));
        
        const objects = this.canvas.getObjects();
        objects.forEach(obj => {
            obj.scaleX *= factor;
            obj.scaleY *= factor;
        });
        
        this.canvas.renderAll();
        this.updateCupPreview();
    }

    rotateSelected(angle) {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            activeObject.rotate = (activeObject.rotate || 0) + angle;
            this.canvas.renderAll();
            this.updateCupPreview();
        }
    }

    setPositionMode(twoSided) {
        this.isTwoSided = twoSided;
        
        const singleBtn = document.getElementById('singleSide');
        const twoBtn = document.getElementById('twoSides');
        
        if (twoSided) {
            singleBtn.classList.remove('active');
            twoBtn.classList.add('active');
        } else {
            singleBtn.classList.add('active');
            twoBtn.classList.remove('active');
        }
        
        this.updateCupPreview();
    }

    setupCupPreview() {
        this.updateCupPreview();
    }

    updateCupPreview() {
        const ctx = this.previewCtx;
        const canvas = this.previewCanvas;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw cup outline
        this.drawCupOutline(ctx, canvas.width, canvas.height);
        
        // Apply cylindrical mapping
        this.applyCylindricalMapping(ctx, canvas.width, canvas.height);
    }

    drawCupOutline(ctx, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        const cupWidth = width * 0.6;
        const cupHeight = height * 0.7;
        
        // Draw curved cup wrap shape (trapezoidal with curved edges)
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        
        // Calculate the curved cup wrap dimensions
        const topWidth = cupWidth * 1.1; // Top is wider
        const bottomWidth = cupWidth * 0.9; // Bottom is narrower
        const curveHeight = cupHeight * 0.1; // Height of the curved edges
        
        // Start from top-left
        ctx.moveTo(centerX - topWidth/2, centerY - cupHeight/2);
        
        // Top curved edge
        ctx.quadraticCurveTo(
            centerX, centerY - cupHeight/2 - curveHeight,
            centerX + topWidth/2, centerY - cupHeight/2
        );
        
        // Right side (slightly angled inward)
        ctx.lineTo(centerX + bottomWidth/2, centerY + cupHeight/2);
        
        // Bottom curved edge
        ctx.quadraticCurveTo(
            centerX, centerY + cupHeight/2 + curveHeight,
            centerX - bottomWidth/2, centerY + cupHeight/2
        );
        
        // Left side (slightly angled inward)
        ctx.lineTo(centerX - topWidth/2, centerY - cupHeight/2);
        
        // Fill the shape
        ctx.fill();
        ctx.stroke();
    }

    applyCylindricalMapping(ctx, width, height) {
        const objects = this.canvas.getObjects();
        const centerX = width / 2;
        const centerY = height / 2;
        const cupWidth = width * 0.6;
        const cupHeight = height * 0.7;
        
        // Calculate the curved cup wrap dimensions
        const topWidth = cupWidth * 1.1;
        const bottomWidth = cupWidth * 0.9;
        
        objects.forEach(obj => {
            if (obj.type === 'image') {
                this.mapImageToCupWrap(ctx, obj, centerX, centerY, topWidth, bottomWidth, cupHeight);
            } else if (obj.type === 'text') {
                this.mapTextToCupWrap(ctx, obj, centerX, centerY, topWidth, bottomWidth, cupHeight);
            }
        });
    }

    mapImageToCupWrap(ctx, imageObj, centerX, centerY, topWidth, bottomWidth, cupHeight) {
        // Get image data from fabric object
        const img = imageObj.getElement();
        if (!img) return;

        // Create a clipping path for the cup wrap shape
        ctx.save();
        ctx.beginPath();
        
        // Calculate the curved cup wrap dimensions
        const curveHeight = cupHeight * 0.1;
        
        // Start from top-left
        ctx.moveTo(centerX - topWidth/2, centerY - cupHeight/2);
        
        // Top curved edge
        ctx.quadraticCurveTo(
            centerX, centerY - cupHeight/2 - curveHeight,
            centerX + topWidth/2, centerY - cupHeight/2
        );
        
        // Right side (slightly angled inward)
        ctx.lineTo(centerX + bottomWidth/2, centerY + cupHeight/2);
        
        // Bottom curved edge
        ctx.quadraticCurveTo(
            centerX, centerY + cupHeight/2 + curveHeight,
            centerX - bottomWidth/2, centerY + cupHeight/2
        );
        
        // Left side (slightly angled inward)
        ctx.lineTo(centerX - topWidth/2, centerY - cupHeight/2);
        
        ctx.clip();

        // Calculate image position and size within the cup wrap
        const imageLeft = imageObj.left;
        const imageTop = imageObj.top;
        const imageWidth = imageObj.width * imageObj.scaleX;
        const imageHeight = imageObj.height * imageObj.scaleY;
        
        // Map the image to the cup wrap area
        const wrapLeft = centerX - topWidth/2;
        const wrapTop = centerY - cupHeight/2;
        const wrapWidth = topWidth;
        const wrapHeight = cupHeight;
        
        // Calculate the relative position of the image within the design canvas
        const canvasWidth = this.canvas.width;
        const canvasHeight = this.canvas.height;
        
        const relativeX = (imageLeft + imageWidth/2) / canvasWidth;
        const relativeY = (imageTop + imageHeight/2) / canvasHeight;
        
        // Map to cup wrap coordinates
        const targetX = wrapLeft + relativeX * wrapWidth - imageWidth/2;
        const targetY = wrapTop + relativeY * wrapHeight - imageHeight/2;
        
        // Draw the image with proper scaling for the trapezoidal shape
        ctx.drawImage(
            img,
            targetX, targetY, imageWidth, imageHeight
        );
        
        ctx.restore();
    }

    mapTextToCupWrap(ctx, textObj, centerX, centerY, topWidth, bottomWidth, cupHeight) {
        const text = textObj.text;
        const fontSize = textObj.fontSize * 0.5; // Scale down for preview
        const color = textObj.fill;
        
        // Create a clipping path for the cup wrap shape
        ctx.save();
        ctx.beginPath();
        
        // Calculate the curved cup wrap dimensions
        const curveHeight = cupHeight * 0.1;
        
        // Start from top-left
        ctx.moveTo(centerX - topWidth/2, centerY - cupHeight/2);
        
        // Top curved edge
        ctx.quadraticCurveTo(
            centerX, centerY - cupHeight/2 - curveHeight,
            centerX + topWidth/2, centerY - cupHeight/2
        );
        
        // Right side (slightly angled inward)
        ctx.lineTo(centerX + bottomWidth/2, centerY + cupHeight/2);
        
        // Bottom curved edge
        ctx.quadraticCurveTo(
            centerX, centerY + cupHeight/2 + curveHeight,
            centerX - bottomWidth/2, centerY + cupHeight/2
        );
        
        // Left side (slightly angled inward)
        ctx.lineTo(centerX - topWidth/2, centerY - cupHeight/2);
        
        ctx.clip();

        // Calculate text position within the cup wrap
        const textLeft = textObj.left;
        const textTop = textObj.top;
        const textWidth = textObj.width * textObj.scaleX;
        const textHeight = textObj.height * textObj.scaleY;
        
        // Map the text to the cup wrap area
        const wrapLeft = centerX - topWidth/2;
        const wrapTop = centerY - cupHeight/2;
        const wrapWidth = topWidth;
        const wrapHeight = cupHeight;
        
        // Calculate the relative position of the text within the design canvas
        const canvasWidth = this.canvas.width;
        const canvasHeight = this.canvas.height;
        
        const relativeX = (textLeft + textWidth/2) / canvasWidth;
        const relativeY = (textTop + textHeight/2) / canvasHeight;
        
        // Map to cup wrap coordinates
        const targetX = wrapLeft + relativeX * wrapWidth - textWidth/2;
        const targetY = wrapTop + relativeY * wrapHeight - textHeight/2;
        
        // Draw the text
        ctx.font = `${fontSize}px Arial`;
        ctx.fillStyle = color;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        
        ctx.fillText(text, targetX, targetY);
        
        ctx.restore();
    }

    hideUploadArea() {
        const uploadArea = document.getElementById('uploadArea');
        uploadArea.style.display = 'none';
    }

    showPrintModal() {
        this.generatePrintTemplate();
        document.getElementById('printModal').style.display = 'block';
    }

    generatePrintTemplate() {
        const ctx = this.printCtx;
        const canvas = this.printCanvas;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Set background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Calculate print dimensions for cup wrap
        const printWidth = this.cupDiameter * Math.PI + this.bleedArea * 2; // cm
        const printHeight = this.cupHeight + this.bleedArea * 2; // cm
        
        // Convert to pixels (300 DPI)
        const pixelWidth = printWidth * this.dpi / 2.54;
        const pixelHeight = printHeight * this.dpi / 2.54;
        
        // Scale to fit canvas
        const scale = Math.min(
            (canvas.width - 100) / pixelWidth,
            (canvas.height - 100) / pixelHeight
        );
        
        const scaledWidth = pixelWidth * scale;
        const scaledHeight = pixelHeight * scale;
        const x = (canvas.width - scaledWidth) / 2;
        const y = (canvas.height - scaledHeight) / 2;
        
        // Draw bleed area
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(x, y, scaledWidth, scaledHeight);
        
        // Draw safe area
        const safeMargin = this.bleedArea * this.dpi / 2.54 * scale;
        ctx.strokeStyle = '#00ff00';
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(x + safeMargin, y + safeMargin, 
                      scaledWidth - safeMargin * 2, scaledHeight - safeMargin * 2);
        
        // Draw cup wrap outline
        ctx.strokeStyle = '#0000ff';
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        
        // Calculate cup wrap shape within safe area
        const wrapX = x + safeMargin;
        const wrapY = y + safeMargin;
        const wrapWidth = scaledWidth - safeMargin * 2;
        const wrapHeight = scaledHeight - safeMargin * 2;
        
        // Draw curved cup wrap shape
        ctx.beginPath();
        
        // Calculate the curved cup wrap dimensions
        const topWidth = wrapWidth * 1.05; // Top is slightly wider
        const bottomWidth = wrapWidth * 0.95; // Bottom is slightly narrower
        const curveHeight = wrapHeight * 0.05; // Height of the curved edges
        
        // Start from top-left
        ctx.moveTo(wrapX + (wrapWidth - topWidth)/2, wrapY);
        
        // Top curved edge
        ctx.quadraticCurveTo(
            wrapX + wrapWidth/2, wrapY - curveHeight,
            wrapX + (wrapWidth + topWidth)/2, wrapY
        );
        
        // Right side (slightly angled inward)
        ctx.lineTo(wrapX + (wrapWidth + bottomWidth)/2, wrapY + wrapHeight);
        
        // Bottom curved edge
        ctx.quadraticCurveTo(
            wrapX + wrapWidth/2, wrapY + wrapHeight + curveHeight,
            wrapX + (wrapWidth - bottomWidth)/2, wrapY + wrapHeight
        );
        
        // Left side (slightly angled inward)
        ctx.lineTo(wrapX + (wrapWidth - topWidth)/2, wrapY);
        
        ctx.stroke();
        
        // Draw cutting guides
        ctx.strokeStyle = '#0000ff';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        
        // Vertical center line
        ctx.beginPath();
        ctx.moveTo(wrapX + wrapWidth/2, wrapY);
        ctx.lineTo(wrapX + wrapWidth/2, wrapY + wrapHeight);
        ctx.stroke();
        
        // Horizontal center line
        ctx.beginPath();
        ctx.moveTo(wrapX, wrapY + wrapHeight/2);
        ctx.lineTo(wrapX + wrapWidth, wrapY + wrapHeight/2);
        ctx.stroke();
        
        // Draw design content
        this.drawPrintContent(ctx, wrapX, wrapY, wrapWidth, wrapHeight);
        
        // Add labels
        ctx.fillStyle = '#000000';
        ctx.font = '16px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Cup Height: ${this.cupHeight}cm`, 20, 30);
        ctx.fillText(`Cup Diameter: ${this.cupDiameter}cm`, 20, 50);
        ctx.fillText(`Print Size: ${printWidth.toFixed(1)}cm x ${printHeight.toFixed(1)}cm`, 20, 70);
        ctx.fillText(`Resolution: ${this.dpi} DPI`, 20, 90);
    }

    drawPrintContent(ctx, x, y, width, height) {
        const objects = this.canvas.getObjects();
        
        objects.forEach(obj => {
            if (obj.type === 'image') {
                this.drawPrintImage(ctx, obj, x, y, width, height);
            } else if (obj.type === 'text') {
                this.drawPrintText(ctx, obj, x, y, width, height);
            }
        });
    }

    drawPrintImage(ctx, imageObj, x, y, width, height) {
        const img = imageObj.getElement();
        if (!img) return;
        
        // Scale and position image for print
        const scaleX = width / this.canvas.getWidth();
        const scaleY = height / this.canvas.getHeight();
        
        const printX = x + imageObj.left * scaleX;
        const printY = y + imageObj.top * scaleY;
        const printWidth = imageObj.width * imageObj.scaleX * scaleX;
        const printHeight = imageObj.height * imageObj.scaleY * scaleY;
        
        ctx.save();
        if (imageObj.angle) {
            ctx.translate(printX + printWidth/2, printY + printHeight/2);
            ctx.rotate(imageObj.angle * Math.PI / 180);
            ctx.drawImage(img, -printWidth/2, -printHeight/2, printWidth, printHeight);
        } else {
            ctx.drawImage(img, printX, printY, printWidth, printHeight);
        }
        ctx.restore();
    }

    drawPrintText(ctx, textObj, x, y, width, height) {
        const scaleX = width / this.canvas.getWidth();
        const scaleY = height / this.canvas.getHeight();
        
        const printX = x + textObj.left * scaleX;
        const printY = y + textObj.top * scaleY;
        const fontSize = textObj.fontSize * scaleY;
        
        ctx.save();
        ctx.font = `${fontSize}px Arial`;
        ctx.fillStyle = textObj.fill;
        ctx.textAlign = textObj.textAlign || 'left';
        
        if (textObj.angle) {
            ctx.translate(printX, printY);
            ctx.rotate(textObj.angle * Math.PI / 180);
            ctx.fillText(textObj.text, 0, 0);
        } else {
            ctx.fillText(textObj.text, printX, printY);
        }
        
        ctx.restore();
    }

    downloadTemplate() {
        const link = document.createElement('a');
        link.download = 'cup-template.png';
        link.href = this.canvas.toDataURL('image/png');
        link.click();
    }

    downloadHighResTemplate() {
        // Create high-resolution canvas
        const highResCanvas = document.createElement('canvas');
        const highResCtx = highResCanvas.getContext('2d');
        
        // Set high resolution
        const printWidth = this.cupDiameter * Math.PI + this.bleedArea * 2;
        const printHeight = this.cupHeight + this.bleedArea * 2;
        const pixelWidth = printWidth * this.dpi / 2.54;
        const pixelHeight = printHeight * this.dpi / 2.54;
        
        highResCanvas.width = pixelWidth;
        highResCanvas.height = pixelHeight;
        
        // Generate high-res template
        this.generateHighResTemplate(highResCtx, pixelWidth, pixelHeight);
        
        // Download
        const link = document.createElement('a');
        link.download = `cup-template-${this.dpi}dpi.png`;
        link.href = highResCanvas.toDataURL('image/png');
        link.click();
    }

    generateHighResTemplate(ctx, width, height) {
        // White background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        
        // Calculate cup wrap area
        const bleedPixels = this.bleedArea * this.dpi / 2.54;
        const wrapX = bleedPixels;
        const wrapY = bleedPixels;
        const wrapWidth = width - bleedPixels * 2;
        const wrapHeight = height - bleedPixels * 2;
        
        // Draw design content at high resolution within cup wrap area
        this.drawPrintContent(ctx, wrapX, wrapY, wrapWidth, wrapHeight);
        
        // Add cutting guides
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        
        // Bleed area
        ctx.strokeRect(bleedPixels, bleedPixels, wrapWidth, wrapHeight);
        
        // Draw cup wrap outline
        ctx.strokeStyle = '#0000ff';
        ctx.lineWidth = 3;
        
        // Calculate the curved cup wrap dimensions
        const topWidth = wrapWidth * 1.05; // Top is slightly wider
        const bottomWidth = wrapWidth * 0.95; // Bottom is slightly narrower
        const curveHeight = wrapHeight * 0.05; // Height of the curved edges
        
        // Draw curved cup wrap shape
        ctx.beginPath();
        
        // Start from top-left
        ctx.moveTo(wrapX + (wrapWidth - topWidth)/2, wrapY);
        
        // Top curved edge
        ctx.quadraticCurveTo(
            wrapX + wrapWidth/2, wrapY - curveHeight,
            wrapX + (wrapWidth + topWidth)/2, wrapY
        );
        
        // Right side (slightly angled inward)
        ctx.lineTo(wrapX + (wrapWidth + bottomWidth)/2, wrapY + wrapHeight);
        
        // Bottom curved edge
        ctx.quadraticCurveTo(
            wrapX + wrapWidth/2, wrapY + wrapHeight + curveHeight,
            wrapX + (wrapWidth - bottomWidth)/2, wrapY + wrapHeight
        );
        
        // Left side (slightly angled inward)
        ctx.lineTo(wrapX + (wrapWidth - topWidth)/2, wrapY);
        
        ctx.stroke();
        
        // Center lines
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(wrapX + wrapWidth/2, wrapY);
        ctx.lineTo(wrapX + wrapWidth/2, wrapY + wrapHeight);
        ctx.moveTo(wrapX, wrapY + wrapHeight/2);
        ctx.lineTo(wrapX + wrapWidth, wrapY + wrapHeight/2);
        ctx.stroke();
    }

    printTemplate() {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Cup Template Print</title>
                    <style>
                        body { margin: 0; padding: 20px; }
                        img { max-width: 100%; height: auto; }
                    </style>
                </head>
                <body>
                    <img src="${this.printCanvas.toDataURL('image/png')}" alt="Cup Template">
                    <script>window.print();</script>
                </body>
            </html>
        `);
        printWindow.document.close();
    }

    resetDesign() {
        this.canvas.clear();
        this.currentZoom = 1;
        this.hideUploadArea();
        document.getElementById('uploadArea').style.display = 'block';
        this.updateCupPreview();
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new CupDesigner();
});