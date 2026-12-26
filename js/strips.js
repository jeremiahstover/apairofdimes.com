/*
 * Opening strips by code: the header's box, the Random link, and addresses in another form (/nhv, /NHV/, /20261226).
 * And showing upcoming strips once their day comes. Each page sets stripToday, the date in New York.
 */
(function() {
    document.querySelectorAll('[data-from]').forEach(function(el) { el.hidden = el.dataset.from > stripToday; });
    document.querySelectorAll('[data-until]').forEach(function(el) { el.hidden = el.dataset.until <= stripToday; });

    var codes;

    // The codes of the strips out so far.
    function loadCodes() {
        codes = codes || fetch('/codes.json').then(function(r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }).then(function(dates) {
            return Object.keys(dates).filter(function(code) { return dates[code] <= stripToday; });
        }).catch(function(e) {
            codes = null;
            throw e;
        });
        return codes;
    }

    // Codes are Crockford Base32, which reads O as 0, and I and L as 1.
    function normalize(text) {
        return text.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    }

    var form = document.getElementById('strip-finder');
    var input = form.querySelector('input');
    var status = form.querySelector('[role=status]');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        var code = normalize(input.value);
        loadCodes().then(function(list) {
            if (list.indexOf(code) !== -1) {
                window.location.href = '/' + code;
                return;
            }
            status.textContent = 'No strip has that code.';
            input.select();
        }).catch(function() {
            status.textContent = 'Could not look that up. Try again.';
        });
    });
    input.addEventListener('input', function() { status.textContent = ''; });

    // On the document, because the home page can swap in another strip's links.
    document.addEventListener('click', function(e) {
        var link = e.target.closest('#random-link');
        if (!link) return;
        e.preventDefault();
        if (link.hasAttribute('aria-busy')) return;
        link.setAttribute('aria-busy', 'true');
        var message = document.getElementById('random-status');
        if (!message) {
            message = document.createElement('p');
            message.id = 'random-status';
            message.setAttribute('role', 'status');
            link.parentNode.after(message);
        }
        message.textContent = '';
        // Reduced motion produces no animation, so navigation can start immediately.
        var flips = link.getAnimations ? link.getAnimations({subtree: true}).map(function(animation) {
            return animation.finished.catch(function() {});
        }) : [];
        Promise.all([loadCodes(), Promise.all(flips)]).then(function(results) {
            var list = results[0];
            var current = window.location.pathname === '/' ? list[list.length - 1] : window.location.pathname.slice(1);
            var choices = list.filter(function(code) { return code !== current; });
            if (!choices.length) {
                message.textContent = 'No other strips are available yet.';
                return;
            }
            window.location.href = '/' + choices[Math.floor(Math.random() * choices.length)];
        }).catch(function() {
            message.textContent = 'Could not load a random strip. Try again.';
        }).finally(function() {
            link.removeAttribute('aria-busy');
        });
    });

    if (document.getElementById('not-found')) {
        // The images printed this form of the address before strips had codes.
        var dated = window.location.pathname.match(/^\/(\d{4})(\d{2})(\d{2})\/?$/);
        if (dated) window.location.replace('/strips/' + dated.slice(1).join('-') + '/');

        var match = window.location.pathname.match(/^\/([0-9a-z]{3})\/?$/i);
        if (match) {
            loadCodes().then(function(list) {
                var code = normalize(match[1]);
                if (list.indexOf(code) !== -1) window.location.replace('/' + code);
            }).catch(function() {});
        }
    }
})();
