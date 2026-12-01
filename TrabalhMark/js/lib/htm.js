/**
 * Self-contained htm (Hyperscript Tagged Markup) parser bound to React.createElement
 * + Safe React <Icon /> wrapper around window.lucide.icons (no DOM mutation conflicts).
 */
(function (global) {
  const MODE_SLASH = 0;
  const MODE_TEXT = 1;
  const MODE_WHITESPACE = 2;
  const MODE_TAGNAME = 3;
  const MODE_COMMENT = 4;
  const MODE_PROP_SET = 5;
  const MODE_PROP_APPEND = 6;
  const CHILD_APPEND = 0;

  const evaluate = (h, built, fields, args) => {
    let tmp;
    built[0] = 0;
    for (let i = 1; i < built.length; i++) {
      const type = built[i++];
      const value = built[i] ? ((built[0] |= type ? 1 : 2), fields[built[i++]]) : built[++i];

      if (type === 3) {
        args[0] = value;
      } else if (type === 4) {
        args[1] = Object.assign(args[1] || {}, value);
      } else if (type === 5) {
        (args[1] = args[1] || {})[built[++i]] = value;
      } else if (type === 6) {
        args[1][built[++i]] += value + '';
      } else if (type) {
        tmp = h.apply(value, evaluate(h, value, fields, ['', null]));
        args.push(tmp);
        if (value[0]) {
          built[0] |= 2;
        } else {
          built[i - 2] = CHILD_APPEND;
          built[i] = tmp;
        }
      } else {
        args.push(value);
      }
    }
    return args;
  };

  const build = function (statics) {
    let mode = MODE_TEXT;
    let buffer = '';
    let quote = '';
    let current = [0];
    let char, propName;

    const commit = (field) => {
      if (mode === MODE_TEXT && (field || (buffer = buffer.replace(/^\s*\n\s*|\s*\n\s*$/g, '')))) {
        current.push(0, field, buffer);
      } else if (mode === MODE_TAGNAME && (field || buffer)) {
        current.push(3, field, buffer);
        mode = MODE_WHITESPACE;
      } else if (mode === MODE_WHITESPACE && buffer === '...' && field) {
        current.push(4, field, 0);
      } else if (mode === MODE_WHITESPACE && buffer && !field) {
        current.push(5, 0, true, buffer);
      } else if (mode >= MODE_PROP_SET) {
        if (buffer || (!field && mode === MODE_PROP_SET)) {
          current.push(mode, 0, buffer, propName);
          mode = MODE_PROP_APPEND;
        }
        if (field) {
          current.push(mode, field, 0, propName);
          mode = MODE_PROP_APPEND;
        }
      }
      buffer = '';
    };

    for (let i = 0; i < statics.length; i++) {
      if (i) {
        if (mode === MODE_TEXT) commit();
        commit(i);
      }
      for (let j = 0; j < statics[i].length; j++) {
        char = statics[i][j];
        if (mode === MODE_TEXT) {
          if (char === '<') {
            commit();
            current = [current];
            mode = MODE_TAGNAME;
          } else {
            buffer += char;
          }
        } else if (mode === MODE_COMMENT) {
          if (buffer === '--' && char === '>') {
            mode = MODE_TEXT;
            buffer = '';
          } else {
            buffer = char + buffer[0];
          }
        } else if (quote) {
          if (char === quote) {
            quote = '';
          } else {
            buffer += char;
          }
        } else if (char === '"' || char === "'") {
          quote = char;
        } else if (char === '>') {
          commit();
          mode = MODE_TEXT;
        } else if (!mode) {
          // MODE_SLASH
        } else if (char === '=') {
          mode = MODE_PROP_SET;
          propName = buffer;
          buffer = '';
        } else if (char === '/' && (mode < MODE_PROP_SET || statics[i][j + 1] === '>')) {
          commit();
          if (mode === MODE_TAGNAME) current = current[0];
          mode = current;
          (current = current[0]).push(2, 0, mode);
          mode = MODE_SLASH;
        } else if (char === ' ' || char === '\t' || char === '\n' || char === '\r') {
          commit();
          mode = MODE_WHITESPACE;
        } else {
          buffer += char;
        }
        if (mode === MODE_TAGNAME && buffer === '!--') {
          mode = MODE_COMMENT;
          current = current[0];
        }
      }
    }
    commit();
    return current;
  };

  const CACHES = new Map();
  const regular = function (statics) {
    let tmp = CACHES.get(this);
    if (!tmp) {
      tmp = new Map();
      CACHES.set(this, tmp);
    }
    tmp = evaluate(this, tmp.get(statics) || (tmp.set(statics, (tmp = build(statics))), tmp), arguments, []);
    return tmp.length > 1 ? tmp : tmp[0];
  };

  const htm = regular.bind(global.React.createElement);
  global.html = htm;

  /**
   * Safe Lucide icon renderer for React 18 using lucide.icons definitions.
   */
  function toPascalCase(str) {
    return String(str || '')
      .replace(/(^\w|-\w)/g, (m) => m.replace('-', '').toUpperCase());
  }

  function Icon({ name, size = 18, strokeWidth = 1.85, className = '', color = 'currentColor' }) {
    const React = global.React;
    const icons = (global.lucide && global.lucide.icons) || {};
    const key = icons[name] ? name : toPascalCase(name);
    const iconNode = icons[key];

    if (!iconNode) {
      return React.createElement(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: color,
          strokeWidth,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          className,
          'aria-hidden': 'true',
        },
        React.createElement('circle', { cx: 12, cy: 12, r: 8 })
      );
    }

    // lucide.icons[Key] in lucide@latest UMD can be an array of [tag, attrs] or [tag, attrs, children]
    let childrenNodes = [];
    if (Array.isArray(iconNode)) {
      if (Array.isArray(iconNode[0])) {
        // Format: [[tag, attrs], [tag, attrs], ...]
        childrenNodes = iconNode;
      } else if (typeof iconNode[0] === 'string' && Array.isArray(iconNode[2])) {
        // Format: ['svg', defaultAttrs, [[tag, attrs], ...]]
        childrenNodes = iconNode[2];
      }
    }

    return React.createElement(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: color,
        strokeWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        className: `shrink-0 ${className}`.trim(),
        'aria-hidden': 'true',
      },
      childrenNodes.map(([tag, attrs], idx) =>
        React.createElement(tag, Object.assign({ key: idx }, attrs))
      )
    );
  }

  global.Icon = Icon;
})(window);
