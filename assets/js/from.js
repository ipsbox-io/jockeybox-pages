/* ストアのリンクに「どの媒体から来たか」を引き継ぐ。
   - 決めた媒体名（FROM）だけを通す。それ以外の値やほかの項目は、どこにも渡さない。
   - 媒体名は ?from=x のようにURLで受け取る。無い時は、来る前のサイトの名前（HOSTS）で見分ける。
   - クッキーや端末への保存は使わない。サイト内のリンクに ?from= を付けて引き継ぐ。
   - JavaScript が動かない時は、HTML に書いてあるリンク（ct=site ＝ サイト直接）がそのまま使われる。
   決まりの正本：Studio/projects/box/jockey-game/promotion/2026-12-22-link-tracking/link-rules.md */
(function () {
  'use strict';
  var FROM = ['x', 'instagram', 'threads', 'youtube', 'note', 'tiktok', 'press', 'mail'];
  var HOSTS = {
    't.co': 'x', 'x.com': 'x', 'twitter.com': 'x',
    'instagram.com': 'instagram', 'l.instagram.com': 'instagram',
    'threads.com': 'threads', 'l.threads.com': 'threads', 'threads.net': 'threads', 'l.threads.net': 'threads',
    'youtube.com': 'youtube', 'm.youtube.com': 'youtube',
    'note.com': 'note', 'tiktok.com': 'tiktok'
  };

  function find() {
    var asked = new URLSearchParams(location.search).get('from');
    if (FROM.indexOf(asked) !== -1) return asked;
    try {
      var host = new URL(document.referrer).hostname.replace(/^www\./, '');
      return Object.prototype.hasOwnProperty.call(HOSTS, host) ? HOSTS[host] : '';
    } catch (e) { return ''; }
  }

  var from = find();
  if (!from) return;
  var root = new URL('../../', document.currentScript.src);

  document.querySelectorAll('a[href]').forEach(function (a) {
    if (a.getAttribute('href').charAt(0) === '#') return;
    var url = new URL(a.href);
    if (url.hostname === 'apps.apple.com' && url.searchParams.has('ct')) {
      url.searchParams.set('ct', 'site-' + from);
    } else if (url.hostname === 'play.google.com' && url.searchParams.has('referrer')) {
      url.searchParams.set('referrer', 'utm_source=' + from + '&utm_medium=site&utm_campaign=site-' + from);
    } else if (url.origin === root.origin && url.pathname.indexOf(root.pathname) === 0 && !/\.[a-z0-9]+$/i.test(url.pathname)) {
      url.searchParams.set('from', from);
    } else {
      return;
    }
    a.href = url.href;
  });
})();
