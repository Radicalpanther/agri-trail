// Small DOM renderer shared by the page and component scripts.
const modules = new Map(), factories = new Map();
function define(name, factory) { factories.set(name, factory); }
function require(name) {
  if (!modules.has(name)) {
    const exports = {};
    modules.set(name, exports);
    factories.get(name)(exports, require);
  }
  return modules.get(name);
}
const Fragment = ({children}) => children;
function h(type, props, ...children) {
  return {type, props: children.length ? {...props, children: children.length === 1 ? children[0] : children} : props || {}};
}

let active, cursor, pending = false;
const instances = new Map(), effects = [];
function redraw() {
  if (pending) return;
  pending = true;
  queueMicrotask(render);
}
function slot(init) {
  const i = cursor++;
  return active[i] ??= init();
}
function useState(initial) {
  const state = slot(() => {
    const s = {value: typeof initial === 'function' ? initial() : initial};
    s.set = value => {
      const next = typeof value === 'function' ? value(s.value) : value;
      if (!Object.is(next, s.value)) {
        s.value = next;
        redraw();
      }
    };
    return s;
  });
  return [state.value, state.set];
}
function changed(state, deps) {
  const old = state.deps;
  state.deps = deps;
  return !old || !deps || deps.length !== old.length || deps.some((d,i) => !Object.is(d,old[i]));
}
function useMemo(fn,deps) {
  const state = slot(() => ({}));
  if (changed(state,deps)) state.value = fn();
  return state.value;
}
function useEffect(fn,deps) {
  const state = slot(() => ({}));
  if (changed(state,deps)) effects.push(() => {
    state.cleanup?.();
    state.cleanup = fn();
  });
}
modules.set('ui', {useState, useMemo, useEffect, Suspense:Fragment, useRef:current=>slot(()=>({current})),
  useTransition:()=>[false,fn=>fn()], useCallback:(fn,deps)=>useMemo(()=>fn,deps)});
modules.set('react-dom',{createPortal:node=>node});

const unitless = /^(opacity|zIndex|flex|flexShrink|flexGrow|fontWeight|lineHeight|order|scale|gridRow|gridColumn|aspectRatio|strokeWidth|WebkitLineClamp)$/;
function setProp(el,key,value,old) {
  if (['key','children','ref','prefetch','scroll','priority'].includes(key)) return;
  if (key === 'style') {
    for (const name in old) if (!(name in (value || {}))) el.style[name] = '';
    for (const [name,v] of Object.entries(value || {})) {
      if (name.startsWith('--')) el.style.setProperty(name,v);
      else el.style[name] = typeof v === 'number' && !unitless.test(name) ? v+'px' : v ?? '';
    }
    return;
  }
  if (key.startsWith('on')) {
    const event = key === 'onChange' && el.matches('input:not([type=file]),textarea') ? 'input' : key.slice(2).toLowerCase();
    el['on'+event] = value || null;
    return;
  }
  if (key === 'value' || key === 'checked') {
    if (el[key] !== value && String(el[key]) !== value) el[key] = value ?? '';
    return;
  }
  if (key === 'href' && value?.startsWith('/')) value = localUrl(value);
  if (key === 'className') key = 'class';
  if (key === 'htmlFor') key = 'for';
  if (el instanceof SVGElement && /^(stroke|fill|clip)[A-Z]/.test(key)) key = key.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
  if (value == null || (value === false && !key.startsWith('aria-') && !key.startsWith('data-'))) el.removeAttribute(key);
  else el.setAttribute(key,value === true && !key.includes('-') ? '' : value);
}

function childrenOf(node,path,list) {
  if (node == null || typeof node === 'boolean') return;
  if (Array.isArray(node)) {
    node.forEach((child,i)=>childrenOf(child,path+'/'+(child?.props?.key ?? i),list));
  } else if (typeof node.type === 'function') {
    const id = path+':'+node.type.name;
    active = instances.get(id) || [];
    active.used = true;
    instances.set(id,active);
    cursor = 0;
    childrenOf(node.type(node.props),id,list);
  } else list.push({node,path});
}
function patch(parent,children,path) {
  const list = [];
  childrenOf(children,path,list);
  list.forEach(({node,path},index)=>{
    let el = parent.childNodes[index];
    const tag = node.type;
    if (!el || el.localName !== tag || el._path !== path) {
      const svg = tag === 'svg' || parent instanceof SVGElement;
      const next = !tag ? document.createTextNode('') : svg ? document.createElementNS('http://www.w3.org/2000/svg',tag) : document.createElement(tag);
      if (el) el.replaceWith(next);
      else parent.append(next);
      el = next;
      el._path = path;
    }
    if (!tag) {
      if (el.data !== String(node)) el.data = String(node);
      return;
    }
    const props = node.props, old = el._props || {};
    for (const key in old) if (!(key in props)) setProp(el,key,null,old[key]);
    for (const key in props) if (key !== 'value' && props[key] !== old[key]) setProp(el,key,props[key],old[key]);
    if ('children' in props || 'children' in old) patch(el,props.children,path+'/c');
    if ('value' in props) setProp(el,'value',props.value);
    if (typeof props.ref === 'function') props.ref(el);
    else if (props.ref) props.ref.current = el;
    el._props = props;
  });
  while (parent.childNodes.length > list.length) parent.lastChild.remove();
}
function render() {
  pending = false;
  for (const state of instances.values()) state.used = false;
  patch(document.getElementById('app'),page(),'root');
  for (const [key,state] of instances) if (!state.used) {
    state.forEach(s=>s.cleanup?.());
    instances.delete(key);
  }
  effects.splice(0).forEach(fn=>fn());
}
