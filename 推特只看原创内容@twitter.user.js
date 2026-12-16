// ==UserScript==
// @name         推特只看原创内容
// @namespace    https://github.com/ssoda01
// @version      1.3
// @description  在网页版推特中只查看原创内容，通过油猴菜单控制开关
// @author       sodakoo
// @match        https://twitter.com/*
// @match        https://x.com/*
// @license      GPL-3.0-only
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// ==/UserScript==

(function () {
    'use strict';

    const STORAGE_KEY = 'enabled';
    const REPOST_TEXT_RE = /转帖|轉貼|转发|轉發|リポスト|재게시|repost|retweet/i;
    const REPOST_ICON_SELECTOR = 'svg path[d^="M4.75 3.79"]';

    const style = document.createElement('style');
    style.textContent = `
        html.x-original-only div[data-testid="cellInnerDiv"][data-x-repost-hidden="1"] > div,
        html.x-original-only article[data-testid="tweet"][data-x-repost-hidden="1"] {
            display: none !important;
        }
    `;
    (document.head || document.documentElement).appendChild(style);

    let enabled = GM_getValue(STORAGE_KEY, true);
    let observer = null;
    let rafId = null;
    let menuCommandId = null;

    // 判断是否为转帖
    function isRepostTweet(tweetElement) {
        const socialContextElement = tweetElement.querySelector('[data-testid="socialContext"]');
        if (!socialContextElement) {
            return false;
        }
        const text = socialContextElement.textContent || '';
        if (REPOST_TEXT_RE.test(text)) {
            return true;
        }
        // 多语言兜底：检查推文头部是否包含转帖图标
        if (tweetElement.querySelector(REPOST_ICON_SELECTOR)) {
            return true;
        }
        return false;
    }

    // 扫描并同步所有推文的隐藏标记（兼容虚拟列表节点复用）
    function syncTweets() {
        rafId = null;
        const tweetElements = document.querySelectorAll('article[data-testid="tweet"]');
        for (let i = 0; i < tweetElements.length; i++) {
            const tweetElement = tweetElements[i];
            const target = tweetElement.closest('div[data-testid="cellInnerDiv"]') || tweetElement;
            if (isRepostTweet(tweetElement)) {
                target.setAttribute('data-x-repost-hidden', '1');
            } else {
                target.removeAttribute('data-x-repost-hidden');
            }
        }
    }

    function scheduleSync() {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(syncTweets);
    }

    function startHiding() {
        document.documentElement.classList.add('x-original-only');
        syncTweets();

        if (observer) {
            observer.disconnect();
        }
        observer = new MutationObserver(function (mutationsList) {
            for (let i = 0; i < mutationsList.length; i++) {
                if (mutationsList[i].type === 'childList') {
                    scheduleSync();
                    break;
                }
            }
        });

        const observeTarget = document.body || document.documentElement;
        observer.observe(observeTarget, { childList: true, subtree: true });
    }

    function stopHiding() {
        document.documentElement.classList.remove('x-original-only');
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function toggleEnabled() {
        enabled = !enabled;
        GM_setValue(STORAGE_KEY, enabled);
        if (enabled) {
            startHiding();
        } else {
            stopHiding();
        }
        renderMenu();
    }

    function renderMenu() {
        if (menuCommandId !== null && typeof GM_unregisterMenuCommand === 'function') {
            GM_unregisterMenuCommand(menuCommandId);
        }
        const label = enabled ? '✅ 只看原创内容（已开启）' : '⬜ 只看原创内容（已关闭）';
        menuCommandId = GM_registerMenuCommand(label, toggleEnabled);
    }

    renderMenu();
    if (enabled) {
        startHiding();
    }
})();
