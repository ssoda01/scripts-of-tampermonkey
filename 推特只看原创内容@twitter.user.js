// ==UserScript==
// @name         推特只看原创内容
// @namespace    https://github.com/ssoda01
// @version      1.5
// @description  在网页版推特中只查看原创内容，兼容新版x-web
// @author       sodakoo
// @match        https://twitter.com/*
// @match        https://x.com/*
// @license      GPL-3.0-only
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// ==/UserScript==

(function () {
    'use strict';

    const INSTANCE_SYMBOL = Symbol.for('ssoda01.xOriginalOnly');
    const HTML_ATTR = 'data-ssoda01-x-original-only';
    const HTML_VERSION_ATTR = 'data-ssoda01-x-original-only-version';
    const SCRIPT_VERSION = (typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version) || '1.5';
    const REPOST_HIDDEN_ATTR = 'data-ssoda01-x-repost-hidden';
    const STORAGE_KEY = 'enabled';
    const TOGGLE_TOAST_MS = 2200;
    const REPOST_TEXT_RE = /转帖|轉貼|转发|轉發|リポスト|재게시|repost|retweet/i;

    // 适配器模式：同时兼容旧版 responsive-web 与新版 x-web 前端结构
    const FRONTEND_ADAPTERS = [
        {
            name: 'x-web',
            tweetSelector: 'div[role="article"]',
            getHideTarget(tweetEl) {
                return tweetEl;
            },
            getSocialContext(tweetEl) {
                const labelledBy = tweetEl.getAttribute('aria-labelledby');
                if (labelledBy) {
                    const tokens = labelledBy.trim().split(/\s+/);
                    for (let i = 0; i < tokens.length; i++) {
                        if (tokens[i].endsWith('-social')) {
                            const el = document.getElementById(tokens[i]);
                            if (el && tweetEl.contains(el)) {
                                return el;
                            }
                        }
                    }
                }
                return tweetEl.querySelector('[id$="-social"]');
            },
            hasRepostIcon(_tweetEl, socialEl) {
                return Boolean(socialEl.querySelector('svg[data-icon="icon-repost-fill"], svg[data-icon="icon-repost"]'));
            },
        },
        {
            name: 'legacy',
            tweetSelector: 'article[data-testid="tweet"]',
            getHideTarget(tweetEl) {
                return tweetEl.closest('div[data-testid="cellInnerDiv"]') || tweetEl;
            },
            getSocialContext(tweetEl) {
                return tweetEl.querySelector('[data-testid="socialContext"]');
            },
            hasRepostIcon(tweetEl) {
                const icons = tweetEl.querySelectorAll('svg path[d^="M4.75 3.79"]');
                for (let i = 0; i < icons.length; i++) {
                    if (!icons[i].closest('[role="group"]')) {
                        return true;
                    }
                }
                return false;
            },
        },
    ];

    const root = document.documentElement;
    if (!root || window[INSTANCE_SYMBOL]) {
        return;
    }
    window[INSTANCE_SYMBOL] = true;
    root.setAttribute(HTML_VERSION_ATTR, SCRIPT_VERSION);

    const style = document.createElement('style');
    style.setAttribute(HTML_ATTR, 'style');
    style.textContent = `
        html[${HTML_ATTR}="1"] div[data-testid="cellInnerDiv"][${REPOST_HIDDEN_ATTR}="1"] > div,
        html[${HTML_ATTR}="1"] article[data-testid="tweet"][${REPOST_HIDDEN_ATTR}="1"] {
            display: none !important;
        }
        /* 新版 x-web 虚拟列表（li[data-index]）在高度为 0 时会忽略 ResizeObserver 测高并保留估算高度导致大块空白；
           折叠为 1px 不可见占位即可触发虚拟列表重新计算并收起空白 */
        html[${HTML_ATTR}="1"] div[role="article"][${REPOST_HIDDEN_ATTR}="1"] {
            height: 1px !important;
            min-height: 0 !important;
            max-height: 1px !important;
            padding: 0 !important;
            margin: 0 !important;
            border: 0 !important;
            overflow: hidden !important;
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
        }
        html[${HTML_ATTR}="1"] div[role="article"][${REPOST_HIDDEN_ATTR}="1"] > * {
            display: none !important;
        }
        .ssoda01-x-original-only-toast {
            position: fixed;
            top: 16px;
            right: 16px;
            z-index: 2147483647;
            display: flex;
            align-items: center;
            gap: 10px;
            max-width: min(360px, calc(100vw - 32px));
            padding: 10px 14px;
            background: rgba(15, 20, 25, 0.92);
            color: #eff3f4;
            border: 1px solid rgba(255, 255, 255, 0.16);
            border-radius: 10px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            font-size: 13px;
            line-height: 1.45;
            opacity: 1;
            transform: translateY(0);
            transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .ssoda01-x-original-only-toast--hide {
            opacity: 0;
            transform: translateY(-6px);
            pointer-events: none;
        }
        .ssoda01-x-original-only-toast__close {
            flex-shrink: 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 22px;
            height: 22px;
            padding: 0;
            border: none;
            border-radius: 9999px;
            background: transparent;
            color: #eff3f4;
            font-size: 16px;
            line-height: 1;
            cursor: pointer;
            opacity: 0.75;
            transition: opacity 0.15s ease, background-color 0.15s ease;
        }
        .ssoda01-x-original-only-toast__close:hover {
            opacity: 1;
            background: rgba(255, 255, 255, 0.12);
        }
    `;
    (document.head || root).appendChild(style);

    let enabled = Boolean(GM_getValue(STORAGE_KEY, true));
    let observer = null;
    let rafId = null;
    let menuCommandId = null;
    let removeActiveToast = null;

    // 判断是否为转帖
    function isRepostTweet(tweetElement, adapter) {
        const socialContextElement = adapter.getSocialContext(tweetElement);
        if (!socialContextElement) {
            return false;
        }
        // 优先检查社交上下文中的转帖图标（跨语言稳定）
        if (adapter.hasRepostIcon(tweetElement, socialContextElement)) {
            return true;
        }
        // 文本正则兜底
        const text = socialContextElement.textContent || '';
        return REPOST_TEXT_RE.test(text);
    }

    // 扫描并同步所有推文的隐藏标记（兼容虚拟列表节点复用）
    function syncTweets() {
        rafId = null;
        for (let a = 0; a < FRONTEND_ADAPTERS.length; a++) {
            const adapter = FRONTEND_ADAPTERS[a];
            const tweetElements = document.querySelectorAll(adapter.tweetSelector);
            for (let i = 0; i < tweetElements.length; i++) {
                const tweetElement = tweetElements[i];
                const target = adapter.getHideTarget(tweetElement);
                if (isRepostTweet(tweetElement, adapter)) {
                    target.setAttribute(REPOST_HIDDEN_ATTR, '1');
                } else {
                    target.removeAttribute(REPOST_HIDDEN_ATTR);
                }
            }
        }
    }

    function scheduleSync() {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(syncTweets);
    }

    function startHiding() {
        root.setAttribute(HTML_ATTR, '1');
        syncTweets();

        if (observer) {
            observer.disconnect();
        }
        observer = new MutationObserver(function (mutationsList) {
            for (let i = 0; i < mutationsList.length; i++) {
                const type = mutationsList[i].type;
                if (type === 'childList' || type === 'attributes') {
                    scheduleSync();
                    break;
                }
            }
        });

        const observeTarget = document.body || root;
        observer.observe(observeTarget, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['data-href', 'aria-labelledby'],
        });
    }

    function stopHiding() {
        root.setAttribute(HTML_ATTR, '0');
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function showToast(text, durationMs) {
        if (removeActiveToast) {
            removeActiveToast();
        }

        const toast = document.createElement('div');
        toast.className = 'ssoda01-x-original-only-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');

        const message = document.createElement('span');
        message.textContent = text;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'ssoda01-x-original-only-toast__close';
        closeBtn.setAttribute('aria-label', '关闭提示');
        closeBtn.textContent = '×';

        let dismissed = false;
        let timerId = null;
        let removeTimerId = null;

        function removeImmediately() {
            dismissed = true;
            if (timerId !== null) {
                clearTimeout(timerId);
                timerId = null;
            }
            if (removeTimerId !== null) {
                clearTimeout(removeTimerId);
                removeTimerId = null;
            }
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
            if (removeActiveToast === removeImmediately) {
                removeActiveToast = null;
            }
        }

        function dismiss() {
            if (dismissed) {
                return;
            }
            dismissed = true;
            if (timerId !== null) {
                clearTimeout(timerId);
                timerId = null;
            }
            toast.classList.add('ssoda01-x-original-only-toast--hide');
            removeTimerId = setTimeout(removeImmediately, 220);
        }

        removeActiveToast = removeImmediately;
        closeBtn.addEventListener('click', dismiss);
        toast.appendChild(message);
        toast.appendChild(closeBtn);

        function mount() {
            if (dismissed) {
                return;
            }
            const container = document.body || document.documentElement;
            if (!container) {
                return;
            }
            container.appendChild(toast);
            timerId = setTimeout(dismiss, durationMs);
        }

        if (document.body) {
            mount();
        } else {
            document.addEventListener('DOMContentLoaded', mount, { once: true });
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
        showToast(enabled ? '已开启「推特只看原创内容」' : '已关闭「推特只看原创内容」', TOGGLE_TOAST_MS);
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
    } else {
        root.setAttribute(HTML_ATTR, '0');
    }
})();