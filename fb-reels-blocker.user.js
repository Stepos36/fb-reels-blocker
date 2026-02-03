// ==UserScript==
// @name         Facebook Reels Blocker
// @namespace    https://github.com/yournamespace/fb-reels-blocker
// @version      2.0.0
// @description  Removes Reels, Meta AI, Video/Gaming nav buttons, and sponsored post action panels from Facebook
// @author       You
// @match        https://www.facebook.com/*
// @match        https://facebook.com/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    const INTERVAL_MS = 800;
    const LOG = false;

    const ARIA_BLOCK = [
        /\breel/i,
        /\bshort.?video/i,
        /\bvideo\b/i,
        /\bgaming\b/i,
    ];

    const TEXT_BLOCK = [
        /^reels?$/i,
        /^short videos?$/i,
        /^Meta AI$/,
    ];

    const HREF_BLOCK = [
        /\/reels/,
        /\/watch\/?/,
        /\/gaming/,
    ];

    // Image / SVG sources that fingerprint Meta AI widgets
    const META_AI_IMG = [
        /gen-ai-ring/i,
        /945alryxBr3/,
    ];

    function log(...args) {
        if (LOG) console.log('[FB-Block]', ...args);
    }

    function getRemovableAncestor(el) {
        let node = el;
        for (let i = 0; i < 15; i++) {
            if (!node || !node.parentElement) break;
            node = node.parentElement;
            if (node.tagName === 'ARTICLE') return node;
            if (node.tagName === 'DIV' && node.hasAttribute('data-ft')) return node;
            // Nav bar <li> items
            if (node.tagName === 'LI') return node;
        }
        return null;
    }

    function remove(el, reason) {
        const target = getRemovableAncestor(el) || el;
        if (target && target.parentElement) {
            log('Removed:', reason);
            target.remove();
            return true;
        }
        return false;
    }

    function cleanByAria() {
        document.querySelectorAll('[aria-label]').forEach((el) => {
            const val = el.getAttribute('aria-label');
            if (ARIA_BLOCK.some((p) => p.test(val))) remove(el, `aria-label: ${val}`);
        });
    }

    function cleanByHref() {
        document.querySelectorAll('a[href]').forEach((el) => {
            const href = el.getAttribute('href');
            if (HREF_BLOCK.some((p) => p.test(href))) remove(el, `href: ${href}`);
        });
    }

    function cleanByText() {
        document.querySelectorAll('span, div[role="heading"]').forEach((el) => {
            const text = el.textContent?.trim();
            if (!text || text.length > 30) return;
            if (TEXT_BLOCK.some((p) => p.test(text))) remove(el, `text: ${text}`);
        });
    }

    function cleanByDataFt() {
        document.querySelectorAll('[data-ft]').forEach((el) => {
            const ft = el.getAttribute('data-ft');
            if (ft && /reel/i.test(ft)) {
                log('Removed: data-ft reel');
                el.remove();
            }
        });
    }

    function cleanMetaAI() {
        // Remove by known image fingerprints in src or xlink:href
        document.querySelectorAll('img[src], image[xlink\\:href]').forEach((el) => {
            const src = el.getAttribute('src') || el.getAttribute('xlink:href') || '';
            if (META_AI_IMG.some((p) => p.test(src))) remove(el, `Meta AI img: ${src}`);
        });

        // Remove SVG elements with aria-label="Meta AI profile photo"
        document.querySelectorAll('svg[aria-label]').forEach((el) => {
            if (/meta ai/i.test(el.getAttribute('aria-label'))) remove(el, 'Meta AI SVG');
        });
    }

    function cleanPostPanels() {
        // Targets the floating action panel that contains the "..." menu + injected "X" link.
        // Signature: a div containing both a button with aria-label="Actions for this post"
        // and an <a class="hidepostlink"> — walk up to the shared container and nuke it.
        document.querySelectorAll('a.hidepostlink').forEach((el) => {
            // The shared wrapper is the closest ancestor div that also holds the actions button
            let node = el.parentElement;
            for (let i = 0; i < 6; i++) {
                if (!node) break;
                if (node.querySelector('[aria-label="Actions for this post"]')) {
                    log('Removed: post action panel');
                    node.remove();
                    return;
                }
                node = node.parentElement;
            }
        });
    }

    function interceptNavigation() {
        if (/^\/reels|^\/watch|^\/gaming/.test(window.location.pathname)) {
            log('Intercepted nav, redirecting home');
            window.location.href = 'https://www.facebook.com/';
        }
    }

    function run() {
        interceptNavigation();
        cleanByAria();
        cleanByHref();
        cleanByText();
        cleanByDataFt();
        cleanMetaAI();
        cleanPostPanels();
    }

    run();
    setInterval(run, INTERVAL_MS);

    new MutationObserver((mutations) => {
        if (mutations.some((m) => m.addedNodes.length > 0)) run();
    }).observe(document.documentElement, { childList: true, subtree: true });

})();
