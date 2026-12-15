(function () {
  // theme toggle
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
    var iconHtml = p.img
      ? '<img class="project-icon-img" src="' + p.img + '" alt="' + p.name + ' icon" loading="lazy">'
      : '<div class="project-icon">' + p.icon + '</div>';
    var badges = '<div class="project-badges">' +
      (p.category ? '<span class="tag">' + p.category + '</span>' : '') +
      (p.featured ? '<span class="tag tag-accent">Featured</span>' : '') +
      '</div>';
    var storyLink = p.slug
      ? '<a class="project-link" href="projects/' + p.slug + '.html">Read the story →</a>'
      : '';
    var linkLabel = p.linkLabel || 'App Store ↗';
    var linkTarget = p.external === false ? '' : ' target="_blank" rel="noopener"';
    return '<article class="project-card">' +
      iconHtml +
      '<h3>' + p.name + '</h3>' +
      badges +
      '<p>' + p.desc + '</p>' +
      '<div class="project-foot"><a class="project-link" href="' + p.url + '"' + linkTarget + '>' + linkLabel + '</a>' +
      storyLink + '</div></article>';
  }

  // project case-study detail
  var projectContent = document.getElementById('projectContent');
  if (projectContent && window.PROJECTS) {
    var pslug = document.body.dataset.slug;
    var project = window.PROJECTS.filter(function (p) { return p.slug === pslug; })[0];
    if (project) {
      document.title = project.name + ' · Case Study · Indie Developer';
      var ptitle = document.getElementById('projectTitle');
      var pbadges = document.getElementById('projectBadges');
      if (ptitle) ptitle.textContent = project.name;
      var detailUrl = project.url.indexOf('http') === 0 ? project.url : '../' + project.url;
      if (pbadges) pbadges.innerHTML = (project.category ? '<span class="tag">' + project.category + '</span>' : '') +
        '<a class="project-link" href="' + detailUrl + '"' +
        (project.external === false ? '' : ' target="_blank" rel="noopener"') + '>' +
        (project.linkLabel || 'View on App Store ↗') + '</a>';
      projectContent.innerHTML = (function () {
        var html = project.cover
          ? '<img class="project-cover" src="../' + project.cover + '" alt="' + project.name + ' cover">'
          : '';
        var inList = false;
        project.story.forEach(function (block) {
          if (block.indexOf('## ') === 0) {
            if (inList) { html += '</ul>'; inList = false; }
            html += '<h2>' + block.slice(3) + '</h2>';
          } else if (block.indexOf('- ') === 0) {
            if (!inList) { html += '<ul>'; inList = true; }
            html += '<li>' + block.slice(2) + '</li>';
          } else {
            if (inList) { html += '</ul>'; inList = false; }
            html += '<p>' + block + '</p>';
          }
        });
        if (inList) html += '</ul>';
        return html;
      })();
    }
  }

  function postCard(post, withExcerpt) {
    return '<a class="post-card" href="blog/' + post.slug + '.html">' +
      '<h3>' + post.title + '</h3>' +
      (withExcerpt !== false ? '<p>' + post.excerpt + '</p>' : '') +
      '<div class="post-meta"><span>' + post.date + '</span>' +
      '<span class="post-tags">' + post.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '</span>' +
      '<span class="post-read">Read →</span></div></a>';
  }

  function toolCard(t) {
    return '<a class="tool-card" href="' + t.url + '">' +
      '<span class="tool-icon">' + t.icon + '</span>' +
      '<span><h3>' + t.name + '</h3><p>' + t.desc + '</p></span></a>';
  }

  // featured projects (home)
  var featured = document.getElementById('featuredProjects');
  if (featured) {
    featured.innerHTML = window.PROJECTS.filter(function (p) { return p.featured; }).map(projectCard).join('');
  }
  // all projects
  var allProjects = document.getElementById('allProjects');
  if (allProjects) {
    allProjects.innerHTML = window.PROJECTS.map(projectCard).join('');
  }
  // featured posts (home)
  var featuredPosts = document.getElementById('featuredPosts');
  if (featuredPosts) {
    featuredPosts.innerHTML = window.POSTS.slice(0, 2).map(function (p) { return postCard(p); }).join('');
  }
  // all posts
  var allPosts = document.getElementById('allPosts');
  if (allPosts) {
    allPosts.innerHTML = window.POSTS.map(function (p) { return postCard(p, true); }).join('');
  }
  // tools
  var allTools = document.getElementById('allTools');
  if (allTools) {
    allTools.innerHTML = window.TOOLS.map(toolCard).join('');
  }
  // home tools
  var homeTools = document.getElementById('homeTools');
  if (homeTools) {
    homeTools.innerHTML = window.TOOLS.map(toolCard).join('');
  }

  // newsletter subscribe (front-end only; store locally, show confirmation)
  var newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = newsletterForm.querySelector('input[name="email"]').value.trim();
      var note = document.getElementById('newsletterNote');
      if (!email || email.indexOf('@') < 1) {
        if (note) { note.textContent = 'Please enter a valid email address.'; note.className = 'newsletter-note error'; }
        return;
      }
      var list = [];
      try { list = JSON.parse(localStorage.getItem('portfolio-subs') || '[]'); } catch (err) { list = []; }
      if (list.indexOf(email) === -1) { list.push(email); localStorage.setItem('portfolio-subs', JSON.stringify(list)); }
      if (note) { note.textContent = 'Thanks! You are on the list. (This is a demo — hook up your email service to go live.)'; note.className = 'newsletter-note'; }
      newsletterForm.reset();
    });
  }

  // blog post detail (rendered into #postContent based on current slug)
  var postContent = document.getElementById('postContent');
  if (postContent && window.POSTS) {
    var slug = document.body.dataset.slug;
    var post = window.POSTS.filter(function (p) { return p.slug === slug; })[0];
    if (post) {
      document.title = post.title + ' · Indie Developer';
      var titleEl = document.getElementById('postTitle');
      var metaEl = document.getElementById('postMeta');
      if (titleEl) titleEl.textContent = post.title;
      if (metaEl) metaEl.innerHTML = '<span>' + post.date + '</span><span class="post-tags">' +
        post.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '</span>';
      postContent.innerHTML = (function () {
        var html = '';
        var inList = false;
        post.content.forEach(function (block) {
          if (block.indexOf('## ') === 0) {
            if (inList) { html += '</ul>'; inList = false; }
            html += '<h2>' + block.slice(3) + '</h2>';
          } else if (block.indexOf('- [ ] ') === 0) {
            if (inList) { html += '</ul>'; inList = false; }
            html += '<label class="check post-check"><input type="checkbox"> ' + block.slice(6) + '</label>';
          } else if (block.indexOf('- ') === 0) {
            if (!inList) { html += '<ul>'; inList = true; }
            html += '<li>' + block.slice(2) + '</li>';
          } else {
            if (inList) { html += '</ul>'; inList = false; }
            html += '<p>' + block + '</p>';
          }
        });
        if (inList) html += '</ul>';
        return html;
      })();
    }
  }
})();
