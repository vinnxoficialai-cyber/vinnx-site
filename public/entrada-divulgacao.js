// Links antigos do aplicativo e retornos de autenticação também chegam pela raiz.
(() => {
    const aplicativos = {
        'vinnxbarber.com': '/index.html',
        'book.vinnxai.fun': 'https://book.vinnxai.com/',
    };
    const aplicativo = aplicativos[location.hostname];
    if (!aplicativo || location.pathname !== '/') return;

    function abrirLinkDoAplicativo() {
        const { search, hash } = location;
        const parametros = new URLSearchParams(search);
        const consultaDoAplicativo = Array.from(parametros.keys()).some(
            chave => !/^(utm_.*|gclid|dclid|fbclid|msclkid|gbraid|wbraid)$/i.test(chave)
        );
        if (consultaDoAplicativo || hash.startsWith('#/') || hash.includes('=')) {
            location.replace(aplicativo + search + hash);
        }
    }

    abrirLinkDoAplicativo();
    window.addEventListener('hashchange', abrirLinkDoAplicativo);
})();
