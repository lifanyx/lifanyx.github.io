(function () {
  // 主题切换
  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    var saved = localStorage.getItem('portfolio-theme');
    if (saved) document.body.dataset.theme = saved;
    themeBtn.textContent = document.body.dataset.theme === 'dark' ? '🌙' : '☀️';
    themeBtn.addEventListener('click', function () {
      var next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      document.body.dataset.theme = next;
      localStorage.setItem('portfolio-theme', next);
      themeBtn.textContent = next === 'dark' ? '🌙' : '☀️';
    });
  }

  function projectCard(p) {
    return '<article class="project-card">' +
      '<div class="project-icon">' + p.icon + '</div>' +
      '<h3>' + p.name + '</h3>' +
      '<p>' + p.desc + '</p>' +
      '<div class="project-foot"><a class="project-link" href="' + p.url + '" target="_blank" rel="noopener">App Store ↗</a>' +
      (p.featured ? '<span class="tag">精选</span>' : '') + '</div></article>';
  }

  function postCard(post, withExcerpt) {
    return '<article class="post-card">' +
      '<h3>' + post.title + '</h3>' +
      (withExcerpt !== false ? '<p>' + post.excerpt + '</p>' : '') +
      '<div class="post-meta"><span>' + post.date + '</span>' +
      '<span class="post-tags">' + post.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '</span></div></article>';
  }

  function toolCard(t) {
    return '<a class="tool-card" href="' + t.url + '">' +
      '<span class="tool-icon">' + t.icon + '</span>' +
      '<span><h3>' + t.name + '</h3><p>' + t.desc + '</p></span></a>';
  }

  // 首页精选作品
  var featured = document.getElementById('featuredProjects');
  if (featured) {
    featured.innerHTML = window.PROJECTS.filter(function (p) { return p.featured; }).map(projectCard).join('');
  }
  // 全部作品
  var allProjects = document.getElementById('allProjects');
  if (allProjects) {
    allProjects.innerHTML = window.PROJECTS.map(projectCard).join('');
  }
  // 首页精选文章
  var featuredPosts = document.getElementById('featuredPosts');
  if (featuredPosts) {
    featuredPosts.innerHTML = window.POSTS.slice(0, 2).map(function (p) { return postCard(p); }).join('');
  }
  // 全部文章
  var allPosts = document.getElementById('allPosts');
  if (allPosts) {
    allPosts.innerHTML = window.POSTS.map(function (p) { return postCard(p, true); }).join('');
  }
  // 工具
  var allTools = document.getElementById('allTools');
  if (allTools) {
    allTools.innerHTML = window.TOOLS.map(toolCard).join('');
  }
})();
