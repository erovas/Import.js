/**
 * Import.js — pequeño cargador de scripts y hojas de estilo.
 * Modos: 'sync' (XHR síncrono), 'async' (XHR asíncrono) o 'defer' (por defecto).
 * Compatible con IE11+.
 * https://github.com/erovas/Import.js
 */
(function (window, document) {
    'use strict';

    if (window.Import) {
        console.error('Import.js is already loaded.');
        return;
    }

    var HEAD = document.head || document.getElementsByTagName('head')[0];
    function noop() {}

    function isOk(status) {
        return (status >= 200 && status < 300) || status === 304;
    }

    //#region Descarga

    function fetchSync(url, onLoad, onError) {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, false); // Modo 'sync'
        xhr.send();
        if (isOk(xhr.status)) 
            onLoad(xhr.responseText);
        else 
            onError(url, xhr.status, xhr.statusText);
    }

    function fetchAsync(url, onLoad, onError) {
        var xhr = new XMLHttpRequest();
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) 
                return;
            if (isOk(xhr.status)) 
                onLoad(xhr.responseText);
            else 
                onError(url, xhr.status, xhr.statusText);
        };
        xhr.onerror = function () { onError(url, -1, 'network error'); };
        xhr.open('GET', url, true);
        xhr.send();
    }

    //#endregion

    //#region Inyección

    function applyScript(source, onLoad) {
        var script = document.createElement('script');
        script.text = source;
        HEAD.appendChild(script);
        HEAD.removeChild(script);
        onLoad(script);
    }

    function applyStyle(css, onLoad) {
        var style = document.createElement('style');
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        HEAD.appendChild(style);
        onLoad(style);
    }

    //#endregion

    //#region Orquestador

    function loadResource(kind, url, options) {
        options = options || {};
        var mode = options.mode || 'defer';
        var onLoad = options.load || noop;
        var onError = options.error || noop;
        var isStyle = kind === 'style';

        // Modo 'defer': delegamos la carga al navegador.
        if (mode !== 'sync' && mode !== 'async') {
            var el;
            if (isStyle) {
                el = document.createElement('link');
                el.rel = 'stylesheet';
                el.href = url;
            } else {
                el = document.createElement('script');
                el.src = url;
                el.async = false; // preserva orden de ejecución
                el.defer = true;
            }
            el.onload = function () {
                if (!isStyle) HEAD.removeChild(el);
                onLoad(el);
            };
            el.onerror = function () { onError(url, -1, 'network error'); };
            HEAD.appendChild(el);
            return;
        }

        // Modos 'sync' / 'async': descargamos e inyectamos el contenido.
        var apply = isStyle ? applyStyle : applyScript;
        if (mode === 'sync') 
            fetchSync(url, function (src) { apply(src, onLoad); }, onError);
        else 
            fetchAsync(url, function (src) { apply(src, onLoad); }, onError);
    }

    //#endregion

    //#region API

    /**
     * Carga un archivo JavaScript.
     * @param {string} src  URL sin extensión (.js se añade automáticamente)
     * @param {object} [options]
     * @param {'sync'|'async'|'defer'} [options.mode='defer']
     * @param {function} [options.load]   Recibe el elemento <script>
     * @param {function} [options.error]  (url, status, statusText)
     */
    function JS(src, options) {
        loadResource('script', src + '.js', options);
    }

    /**
     * Carga un archivo CSS.
     * @param {string} href  URL sin extensión (.css se añade automáticamente)
     * @param {object} [options]
     * @param {'sync'|'async'|'defer'} [options.mode='defer']
     * @param {function} [options.load]   Recibe el elemento <style> o <link>
     * @param {function} [options.error]  (url, status, statusText)
     */
    function CSS(href, options) {
        loadResource('style', href + '.css', options);
    }

    window.Import = { JS: JS, CSS: CSS };

    //#endregion

})(window, document);