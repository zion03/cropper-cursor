# 🎨 Custom Cup Designer MVP

A modern web-based MVP for designing custom cups with advanced features including cylindrical mapping, precise dimensions, and print-ready output.

## ✨ Features

### 🎯 Cylindrical Mapping
- **Real-time Preview**: See how your design wraps around a 3D cup surface
- **Mathematical Projection**: Uses cylindrical projection algorithms to accurately map flat designs to curved surfaces
- **Visual Distortion**: Automatically applies perspective distortion to simulate the curved cup surface

### 📏 Precise Dimensions
- **Custom Cup Sizes**: Adjustable height (8-20cm) and diameter (6-12cm)
- **Accurate Measurements**: All calculations based on real-world cup dimensions
- **Metric System**: Uses centimeters for precise, professional measurements

### 🖨️ Print-Ready Output
- **High-Resolution Templates**: Generate 300 DPI print-ready files
- **Bleed Areas**: Automatic 0.5cm bleed area for professional printing
- **Cutting Guides**: Built-in alignment and cutting guides
- **Multiple Formats**: Download as PNG or print directly

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No additional software installation required

### Installation
1. Clone or download this repository
2. Open `index.html` in your web browser
3. Or run a local server:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`

## 🎨 How to Use

### 1. Upload Your Design
- **Drag & Drop**: Simply drag an image file onto the canvas
- **Click to Upload**: Click the upload area to select an image file
- **Supported Formats**: JPG, PNG, GIF, WebP

### 2. Add Text
- Enter your text in the text input field
- Adjust font size using the slider (12-72px)
- Choose text color using the color picker
- Click "Add Text" to place it on the canvas

### 3. Customize Your Design
- **Zoom Controls**: Use 🔍+ and 🔍- buttons to zoom in/out
- **Rotation**: Use ↶ and ↷ buttons to rotate selected elements
- **Positioning**: Choose between single-side or two-sided designs
- **Dimensions**: Set exact cup height and diameter

### 4. Preview Your Design
- **Real-time Preview**: See your design mapped to a 3D cup surface
- **Cylindrical Mapping**: Watch as your flat design wraps around the curved surface
- **Live Updates**: All changes are reflected immediately in the preview

### 5. Generate Print-Ready Output
- **Create Cup**: Click the red "CREATE CUP" button to generate the print template
- **Download Template**: Get a high-resolution PNG file ready for printing
- **Print Now**: Send directly to your printer

## 🔧 Technical Details

### Cylindrical Mapping Algorithm
The application uses mathematical cylindrical projection to map flat images to curved surfaces:

```javascript
// Key mathematical concepts:
// - Segments: Divides the cup into vertical segments
// - Angle calculation: angle = (segment / total_segments) * π
// - Scale factor: scaleX = cos(angle)
// - Perspective distortion: Applied per segment
```

### Print Template Generation
- **Resolution**: 300 DPI for professional quality
- **Bleed Area**: 0.5cm automatic bleed for cutting tolerance
- **Cutting Guides**: Center lines and alignment marks
- **Dimensions**: Calculated based on cup circumference (π × diameter)

### Browser Compatibility
- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+

## 📁 Project Structure

```
custom-cup-designer-mvp/
├── index.html          # Main HTML file
├── styles.css          # CSS styles and responsive design
├── script.js           # Main JavaScript application
├── package.json        # Project configuration
└── README.md          # This file
```

## 🛠️ Technologies Used

- **HTML5 Canvas**: For drawing and manipulation
- **Fabric.js**: Advanced canvas library for object manipulation
- **CSS3**: Modern styling with gradients and animations
- **Vanilla JavaScript**: ES6+ features for clean, modern code
- **Responsive Design**: Works on desktop, tablet, and mobile

## 🎯 MVP Features Implemented

### Core Functionality ✅
- [x] Image upload and manipulation
- [x] Text addition and styling
- [x] Real-time cylindrical mapping preview
- [x] Custom cup dimensions
- [x] Print-ready template generation
- [x] High-resolution download

### User Experience ✅
- [x] Drag & drop file upload
- [x] Intuitive controls and interface
- [x] Real-time preview updates
- [x] Responsive design
- [x] Professional styling

### Technical Features ✅
- [x] Mathematical cylindrical projection
- [x] Precise dimension calculations
- [x] Bleed area and cutting guides
- [x] High-resolution output (300 DPI)
- [x] Cross-browser compatibility

## 🔮 Future Enhancements

### Potential Features for Next Iteration
- **Advanced Text Effects**: Curved text, gradients, shadows
- **Image Filters**: Brightness, contrast, saturation controls
- **Templates**: Pre-designed cup templates
- **Multiple Cup Types**: Mugs, tumblers, travel cups
- **Cloud Storage**: Save and share designs
- **Collaboration**: Real-time collaborative editing
- **3D Preview**: Full 3D rotation and viewing
- **Export Formats**: SVG, PDF, AI file support

### Technical Improvements
- **WebGL Rendering**: For better 3D performance
- **Web Workers**: For heavy calculations
- **Service Workers**: For offline functionality
- **Progressive Web App**: Install as desktop app
- **API Integration**: Connect to printing services

## 🤝 Contributing

This is an MVP project designed to validate the concept. For contributions or feedback:

1. Test the application thoroughly
2. Report any bugs or issues
3. Suggest new features
4. Provide user feedback

## 📄 License

This project is open source and available under the MIT License.

## 🎉 Acknowledgments

- **Fabric.js**: For the excellent canvas manipulation library
- **HTML5 Canvas API**: For powerful drawing capabilities
- **Modern Web Standards**: For cross-browser compatibility

---

**Ready to create your custom cup design?** 🎨☕

Open `index.html` in your browser and start designing!
