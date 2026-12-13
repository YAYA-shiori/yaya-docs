/* 幅が狭いとき（800px 以下）は、左のメニュー（#menubar）を、ヘッダの検索欄の左のボタンで開閉する引き出し（ドロワー）にする。
   - この script は head で同期に読み込み、<html> に js-drawer を付ける。CSS は js-drawer があるときだけメニューを畳む
     （JavaScript が動かなければ、メニューは従来どおり本文の下に出る）
   - 開いているときは <html> に drawer-open。引き出しは、ヘッダの下から出る（--drawer-top。ヘッダが画面の外なら画面の上から）
   - 背景の暗幕・Esc・メニューの中のリンクで閉じる。広い画面に戻ると閉じる */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js-drawer');

  var LABELS = {
    ja: ['メニューを開く', 'メニューを閉じる'],
    en: ['Open menu', 'Close menu'],
    'zh-Hant': ['開啟選單', '關閉選單'],
    zh: ['打开菜单', '关闭菜单']
  };
  var ICON_OPEN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg>';
  var ICON_CLOSE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';
  var narrow = window.matchMedia('(max-width: 800px)');

  /* 広い画面では目次（#menubar）自身がスクロールする。頁を移ると読み直されて先頭に戻ってしまうので、
     スクロール位置を sessionStorage に覚えておき、次の頁で戻す（言語を切り替えたときも同じ）。
     戻したあと、いまの頁の項目が見えていなければ（検索や前後のリンクで飛んだとき）、真ん中に寄せる。
     狭い画面では引き出しを開くたびに下の setOpen が合わせるので、ここでは何もしない。
     head で読み込むため、目次の直後に置いた小さな script から呼ぶ（描画前に戻して、ちらつきを防ぐ）。
     同じホストに別のサイトも載るので、キーには menu.js の置き場所（サイトのルート）を含める */
  var KEY = 'ukadoc-menu-scroll:' + (document.currentScript ? new URL('.', document.currentScript.src).pathname : '');
  var scrollReady = false;
  window.ukadocRestoreMenu = function () {
    if (scrollReady) return;
    var menu = document.getElementById('menubar');
    if (!menu) return;
    scrollReady = true;
    if (!narrow.matches) {
      var saved = NaN;
      try { saved = parseInt(sessionStorage.getItem(KEY), 10); } catch (e) {}
      if (saved > 0) menu.scrollTop = saved;
      var cur = menu.querySelector('[aria-current="page"]');
      if (cur) {
        var c = cur.getBoundingClientRect();
        var b = menu.getBoundingClientRect();
        if (c.top < b.top || c.bottom > b.bottom) {
          menu.scrollTop += c.top - b.top - menu.clientHeight / 2;
        }
      }
    }
    menu.addEventListener('scroll', function () {
      if (narrow.matches) return;
      try { sessionStorage.setItem(KEY, String(menu.scrollTop)); } catch (e) {}
    });
  };

  function init() {
    window.ukadocRestoreMenu();
    var drawer = document.getElementById('menubar');
    if (!drawer) return;
    var labels = LABELS[root.lang] || LABELS.ja;

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'ukadoc-drawer-toggle';
    button.setAttribute('aria-controls', 'menubar');
    button.setAttribute('translate', 'no');
    var bar = document.getElementById('search');
    var header = document.getElementById('header');
    if (!bar || !header) return;
    bar.insertBefore(button, bar.firstChild);

    var backdrop = document.createElement('div');
    backdrop.className = 'ukadoc-drawer-backdrop';
    document.body.appendChild(backdrop);

    drawer.setAttribute('tabindex', '-1');

    function render(open) {
      button.innerHTML = open ? ICON_CLOSE : ICON_OPEN;
      button.title = labels[open ? 1 : 0];
      button.setAttribute('aria-label', labels[open ? 1 : 0]);
      button.setAttribute('aria-expanded', String(open));
    }

    function setOpen(open, restoreFocus) {
      if (open === root.classList.contains('drawer-open')) return;
      root.classList.toggle('drawer-open', open);
      render(open);
      if (open) {
        // 引き出しは、ヘッダの下から。いま見ている頁の項目が見えるようにする
        root.style.setProperty('--drawer-top', Math.max(0, header.getBoundingClientRect().bottom) + 'px');
        drawer.scrollTop = 0;
        var cur = drawer.querySelector('[aria-current="page"]');
        if (cur) drawer.scrollTop += cur.getBoundingClientRect().top - drawer.getBoundingClientRect().top - drawer.clientHeight / 2;
        drawer.focus({ preventScroll: true });
      } else if (restoreFocus) {
        button.focus({ preventScroll: true });
      }
    }

    render(false);
    button.addEventListener('click', function () {
      setOpen(!root.classList.contains('drawer-open'), false);
    });
    backdrop.addEventListener('click', function () { setOpen(false, true); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('drawer-open')) setOpen(false, true);
    });
    // 同じ頁の中の見出しへのリンクでも、選んだら閉じて本文を見せる
    drawer.addEventListener('click', function (e) {
      if (narrow.matches && e.target.closest && e.target.closest('a[href]')) setOpen(false, false);
    });
    var onChange = function () { if (!narrow.matches) setOpen(false, false); };
    if (narrow.addEventListener) narrow.addEventListener('change', onChange);
    else if (narrow.addListener) narrow.addListener(onChange);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
