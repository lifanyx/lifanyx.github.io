(function () {
  var dropZone = document.getElementById('dropZone');
  var fileInput = document.getElementById('fileInput');
  var downloadZip = document.getElementById('downloadZip');
  var resetBtn = document.getElementById('resetBtn');
  var previewWrap = document.getElementById('previewWrap');
  var mainCanvas = document.getElementById('mainCanvas');
  var sizesGrid = document.getElementById('sizesGrid');
  var iconNote = document.getElementById('iconNote');

  var sourceImage = null; // HTMLImageElement loaded from file
  var fileName = 'app-icon';

  // iOS icon sizes (points are 1x; assets are generated at pixel sizes)
  var iOS = [
    { name: 'App Store 1024', size: 1024, idiom: 'ios-marketing' },
    { name: 'iPhone 180', size: 180, idiom: 'iphone' },
    { name: 'iPhone 120', size: 120, idiom: 'iphone' },
    { name: 'iPad 167', size: 167, idiom: 'ipad' },
    { name: 'iPad 152', size: 152, idiom: 'ipad' },
    { name: 'iPad 76', size: 76, idiom: 'ipad' },
    { name: 'Spotlight 120', size: 120, idiom: 'ios' },
    { name: 'Spotlight 80', size: 80, idiom: 'ios' },
    { name: 'Settings 87', size: 87, idiom: 'ios' },
    { name: 'Settings 58', size: 58, idiom: 'ios' },
    { name: 'Watch 102', size: 102, idiom: 'watch' },
    { name: 'Watch 87', size: 87, idiom: 'watch' }
  ];

  var android = [
    { name: 'mdpi 48', size: 48, density: 'mdpi' },
    { name: 'hdpi 72', size: 72, density: 'hdpi' },
    { name: 'xhdpi 96', size: 96, density: 'xhdpi' },
    { name: 'xxhdpi 144', size: 144, density: 'xxhdpi' },
    { name: 'xxxhdpi 192', size: 192, density: 'xxxhdpi' },
    { name: 'Play Store 512', size: 512, density: 'playstore' }
  ];

  function readFile(file) {
    if (!file || !file.type.match(/^image\/(png|jpeg|webp)/)) {
      alert('请选择 PNG / JPG / WebP 图片文件。');
      return;
    }
    fileName = file.name.replace(/\.[^.]+$/, '') || 'app-icon';
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        sourceImage = img;
        renderAll();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // center-crop the source to a square, then draw at target size
  function cropToCanvas(targetSize) {
    var c = document.createElement('canvas');
    c.width = targetSize;
    c.height = targetSize;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    var w = sourceImage.naturalWidth;
    var h = sourceImage.naturalHeight;
    var side = Math.min(w, h);
    var sx = (w - side) / 2;
    var sy = (h - side) / 2;
    ctx.drawImage(sourceImage, sx, sy, side, side, 0, 0, targetSize, targetSize);
    return c;
  }

  function renderAll() {
    previewWrap.style.display = 'flex';
    downloadZip.disabled = false;

    // main preview
    var mc = mainCanvas.getContext('2d');
    mc.clearRect(0, 0, 220, 220);
    var preview = cropToCanvas(220);
    mc.drawImage(preview, 0, 0);

    // sizes grid
    sizesGrid.innerHTML = '';
    var all = iOS.concat(android);
    all.forEach(function (item) {
      var chip = document.createElement('div');
      chip.className = 'size-chip';
      var c = cropToCanvas(item.size);
      c.style.width = '32px';
      c.style.height = '32px';
      var label = document.createElement('span');
      label.innerHTML = '<span class="s-name">' + item.name + '</span><br><span class="s-dim">' + item.size + '×' + item.size + 'px</span>';
      chip.appendChild(c);
      chip.appendChild(label);
      sizesGrid.appendChild(chip);
    });

    iconNote.style.display = 'block';
    iconNote.innerHTML = '已生成 <b>' + all.length + '</b> 个尺寸（iOS ' + iOS.length + ' + Android ' + android.length + '）。' +
      '点击「打包下载 ZIP」获取全部图标。' +
      '<b> iOS 提交时无需自己加圆角</b>，系统会自动套圆角遮罩；本工具输出直角图标。';
  }

  dropZone.addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', function () { readFile(fileInput.files[0]); });
  dropZone.addEventListener('dragover', function (e) { e.preventDefault(); dropZone.classList.add('drag'); });
  dropZone.addEventListener('dragleave', function () { dropZone.classList.remove('drag'); });
  dropZone.addEventListener('drop', function (e) {
    e.preventDefault();
    dropZone.classList.remove('drag');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
  });

  resetBtn.addEventListener('click', function () {
    sourceImage = null;
    fileInput.value = '';
    previewWrap.style.display = 'none';
    iconNote.style.display = 'none';
    downloadZip.disabled = true;
  });

  downloadZip.addEventListener('click', function () {
    if (!sourceImage) return;
    if (typeof JSZip === 'undefined') {
      alert('ZIP 库未加载，请检查网络后重试。');
      return;
    }
    var zip = new JSZip();
    var iosFolder = zip.folder('ios');
    var androidFolder = zip.folder('android');

    var pending = iOS.length + android.length;
    var done = 0;

    function checkDone() {
      done++;
      if (done === pending) {
        zip.generateAsync({ type: 'blob' }).then(function (blob) {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = fileName + '-icons.zip';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        });
      }
    }

    iOS.forEach(function (item) {
      cropToCanvas(item.size).toBlob(function (blob) {
        iosFolder.file('icon-' + item.size + '.png', blob);
        checkDone();
      }, 'image/png');
    });

    android.forEach(function (item) {
      var folder = item.density === 'playstore' ? androidFolder : androidFolder.folder('mipmap-' + item.density);
      cropToCanvas(item.size).toBlob(function (blob) {
        folder.file('ic_launcher.png', blob);
        checkDone();
      }, 'image/png');
    });
  });
})();
