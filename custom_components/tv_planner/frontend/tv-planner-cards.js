function e(e,t,i,s){var r,n=arguments.length,a=n<3?t:null===s?s=Object.getOwnPropertyDescriptor(t,i):s;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)a=Reflect.decorate(e,t,i,s);else for(var o=e.length-1;o>=0;o--)(r=e[o])&&(a=(n<3?r(a):n>3?r(t,i,a):r(t,i))||a);return n>3&&a&&Object.defineProperty(t,i,a),a}"function"==typeof SuppressedError&&SuppressedError;const t=globalThis,i=t.ShadowRoot&&(void 0===t.ShadyCSS||t.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),r=new WeakMap;let n=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(i&&void 0===e){const i=void 0!==t&&1===t.length;i&&(e=r.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&r.set(t,e))}return e}toString(){return this.cssText}};const a=e=>new n("string"==typeof e?e:e+"",void 0,s),o=(e,...t)=>{const i=1===e.length?e[0]:t.reduce((t,i,s)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[s+1],e[0]);return new n(i,e,s)},l=i?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const i of e.cssRules)t+=i.cssText;return a(t)})(e):e,{is:d,defineProperty:c,getOwnPropertyDescriptor:h,getOwnPropertyNames:p,getOwnPropertySymbols:u,getPrototypeOf:m}=Object,g=globalThis,v=g.trustedTypes,f=v?v.emptyScript:"",_=g.reactiveElementPolyfillSupport,w=(e,t)=>e,b={toAttribute(e,t){switch(t){case Boolean:e=e?f:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let i=e;switch(t){case Boolean:i=null!==e;break;case Number:i=null===e?null:Number(e);break;case Object:case Array:try{i=JSON.parse(e)}catch(e){i=null}}return i}},$=(e,t)=>!d(e,t),x={attribute:!0,type:String,converter:b,reflect:!1,useDefault:!1,hasChanged:$};Symbol.metadata??=Symbol("metadata"),g.litPropertyMetadata??=new WeakMap;let y=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=x){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const i=Symbol(),s=this.getPropertyDescriptor(e,i,t);void 0!==s&&c(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){const{get:s,set:r}=h(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:s,set(t){const n=s?.call(this);r?.call(this,t),this.requestUpdate(e,n,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??x}static _$Ei(){if(this.hasOwnProperty(w("elementProperties")))return;const e=m(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(w("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(w("properties"))){const e=this.properties,t=[...p(e),...u(e)];for(const i of t)this.createProperty(i,e[i])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const i=this._$Eu(e,t);void 0!==i&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const i=new Set(e.flat(1/0).reverse());for(const e of i)t.unshift(l(e))}else void 0!==e&&t.push(l(e));return t}static _$Eu(e,t){const i=t.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,s)=>{if(i)e.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const i of s){const s=document.createElement("style"),r=t.litNonce;void 0!==r&&s.setAttribute("nonce",r),s.textContent=i.cssText,e.appendChild(s)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){const i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(void 0!==s&&!0===i.reflect){const r=(void 0!==i.converter?.toAttribute?i.converter:b).toAttribute(t,i.type);this._$Em=e,null==r?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(e,t){const i=this.constructor,s=i._$Eh.get(e);if(void 0!==s&&this._$Em!==s){const e=i.getPropertyOptions(s),r="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:b;this._$Em=s;const n=r.fromAttribute(t,e.type);this[s]=n??this._$Ej?.get(s)??n,this._$Em=null}}requestUpdate(e,t,i,s=!1,r){if(void 0!==e){const n=this.constructor;if(!1===s&&(r=this[e]),i??=n.getPropertyOptions(e),!((i.hasChanged??$)(r,t)||i.useDefault&&i.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,i))))return;this.C(e,t,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:r},n){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),!0!==r||void 0!==n)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),!0===s&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,i]of e){const{wrapped:e}=i,s=this[t];!0!==e||this._$AL.has(t)||void 0===s||this.C(t,void 0,i,s)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};y.elementStyles=[],y.shadowRootOptions={mode:"open"},y[w("elementProperties")]=new Map,y[w("finalized")]=new Map,_?.({ReactiveElement:y}),(g.reactiveElementVersions??=[]).push("2.1.2");const k=globalThis,A=e=>e,S=k.trustedTypes,C=S?S.createPolicy("lit-html",{createHTML:e=>e}):void 0,T="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,P="?"+E,L=`<${P}>`,M=document,z=()=>M.createComment(""),N=e=>null===e||"object"!=typeof e&&"function"!=typeof e,R=Array.isArray,H="[ \t\n\f\r]",O=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,D=/-->/g,V=/>/g,U=RegExp(`>|${H}(?:([^\\s"'>=/]+)(${H}*=${H}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),W=/'/g,j=/"/g,F=/^(?:script|style|textarea|title)$/i,I=e=>(t,...i)=>({_$litType$:e,strings:t,values:i}),B=I(1),Z=I(2),q=Symbol.for("lit-noChange"),G=Symbol.for("lit-nothing"),K=new WeakMap,J=M.createTreeWalker(M,129);function X(e,t){if(!R(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==C?C.createHTML(t):t}const Y=(e,t)=>{const i=e.length-1,s=[];let r,n=2===t?"<svg>":3===t?"<math>":"",a=O;for(let t=0;t<i;t++){const i=e[t];let o,l,d=-1,c=0;for(;c<i.length&&(a.lastIndex=c,l=a.exec(i),null!==l);)c=a.lastIndex,a===O?"!--"===l[1]?a=D:void 0!==l[1]?a=V:void 0!==l[2]?(F.test(l[2])&&(r=RegExp("</"+l[2],"g")),a=U):void 0!==l[3]&&(a=U):a===U?">"===l[0]?(a=r??O,d=-1):void 0===l[1]?d=-2:(d=a.lastIndex-l[2].length,o=l[1],a=void 0===l[3]?U:'"'===l[3]?j:W):a===j||a===W?a=U:a===D||a===V?a=O:(a=U,r=void 0);const h=a===U&&e[t+1].startsWith("/>")?" ":"";n+=a===O?i+L:d>=0?(s.push(o),i.slice(0,d)+T+i.slice(d)+E+h):i+E+(-2===d?t:h)}return[X(e,n+(e[i]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),s]};class Q{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let r=0,n=0;const a=e.length-1,o=this.parts,[l,d]=Y(e,t);if(this.el=Q.createElement(l,i),J.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(s=J.nextNode())&&o.length<a;){if(1===s.nodeType){if(s.hasAttributes())for(const e of s.getAttributeNames())if(e.endsWith(T)){const t=d[n++],i=s.getAttribute(e).split(E),a=/([.?@])?(.*)/.exec(t);o.push({type:1,index:r,name:a[2],strings:i,ctor:"."===a[1]?re:"?"===a[1]?ne:"@"===a[1]?ae:se}),s.removeAttribute(e)}else e.startsWith(E)&&(o.push({type:6,index:r}),s.removeAttribute(e));if(F.test(s.tagName)){const e=s.textContent.split(E),t=e.length-1;if(t>0){s.textContent=S?S.emptyScript:"";for(let i=0;i<t;i++)s.append(e[i],z()),J.nextNode(),o.push({type:2,index:++r});s.append(e[t],z())}}}else if(8===s.nodeType)if(s.data===P)o.push({type:2,index:r});else{let e=-1;for(;-1!==(e=s.data.indexOf(E,e+1));)o.push({type:7,index:r}),e+=E.length-1}r++}}static createElement(e,t){const i=M.createElement("template");return i.innerHTML=e,i}}function ee(e,t,i=e,s){if(t===q)return t;let r=void 0!==s?i._$Co?.[s]:i._$Cl;const n=N(t)?void 0:t._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),void 0===n?r=void 0:(r=new n(e),r._$AT(e,i,s)),void 0!==s?(i._$Co??=[])[s]=r:i._$Cl=r),void 0!==r&&(t=ee(e,r._$AS(e,t.values),r,s)),t}class te{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??M).importNode(t,!0);J.currentNode=s;let r=J.nextNode(),n=0,a=0,o=i[0];for(;void 0!==o;){if(n===o.index){let t;2===o.type?t=new ie(r,r.nextSibling,this,e):1===o.type?t=new o.ctor(r,o.name,o.strings,this,e):6===o.type&&(t=new oe(r,this,e)),this._$AV.push(t),o=i[++a]}n!==o?.index&&(r=J.nextNode(),n++)}return J.currentNode=M,s}p(e){let t=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}}class ie{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=G,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=ee(this,e,t),N(e)?e===G||null==e||""===e?(this._$AH!==G&&this._$AR(),this._$AH=G):e!==this._$AH&&e!==q&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>R(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==G&&N(this._$AH)?this._$AA.nextSibling.data=e:this.T(M.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:i}=e,s="number"==typeof i?this._$AC(e):(void 0===i.el&&(i.el=Q.createElement(X(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{const e=new te(s,this),i=e.u(this.options);e.p(t),this.T(i),this._$AH=e}}_$AC(e){let t=K.get(e.strings);return void 0===t&&K.set(e.strings,t=new Q(e)),t}k(e){R(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let i,s=0;for(const r of e)s===t.length?t.push(i=new ie(this.O(z()),this.O(z()),this,this.options)):i=t[s],i._$AI(r),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=A(e).nextSibling;A(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class se{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,r){this.type=1,this._$AH=G,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=r,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=G}_$AI(e,t=this,i,s){const r=this.strings;let n=!1;if(void 0===r)e=ee(this,e,t,0),n=!N(e)||e!==this._$AH&&e!==q,n&&(this._$AH=e);else{const s=e;let a,o;for(e=r[0],a=0;a<r.length-1;a++)o=ee(this,s[i+a],t,a),o===q&&(o=this._$AH[a]),n||=!N(o)||o!==this._$AH[a],o===G?e=G:e!==G&&(e+=(o??"")+r[a+1]),this._$AH[a]=o}n&&!s&&this.j(e)}j(e){e===G?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class re extends se{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===G?void 0:e}}class ne extends se{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==G)}}class ae extends se{constructor(e,t,i,s,r){super(e,t,i,s,r),this.type=5}_$AI(e,t=this){if((e=ee(this,e,t,0)??G)===q)return;const i=this._$AH,s=e===G&&i!==G||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,r=e!==G&&(i===G||s);s&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class oe{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){ee(this,e)}}const le=k.litHtmlPolyfillSupport;le?.(Q,ie),(k.litHtmlVersions??=[]).push("3.3.3");const de=globalThis;class ce extends y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,i)=>{const s=i?.renderBefore??t;let r=s._$litPart$;if(void 0===r){const e=i?.renderBefore??null;s._$litPart$=r=new ie(t.insertBefore(z(),e),e,void 0,i??{})}return r._$AI(e),r})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return q}}ce._$litElement$=!0,ce.finalized=!0,de.litElementHydrateSupport?.({LitElement:ce});const he=de.litElementPolyfillSupport;he?.({LitElement:ce}),(de.litElementVersions??=[]).push("4.2.2");const pe=e=>(t,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(e,t)}):customElements.define(e,t)},ue={attribute:!0,type:String,converter:b,reflect:!1,hasChanged:$},me=(e=ue,t,i)=>{const{kind:s,metadata:r}=i;let n=globalThis.litPropertyMetadata.get(r);if(void 0===n&&globalThis.litPropertyMetadata.set(r,n=new Map),"setter"===s&&((e=Object.create(e)).wrapped=!0),n.set(i.name,e),"accessor"===s){const{name:s}=i;return{set(i){const r=t.get.call(this);t.set.call(this,i),this.requestUpdate(s,r,e,!0,i)},init(t){return void 0!==t&&this.C(s,void 0,e,t),t}}}if("setter"===s){const{name:s}=i;return function(i){const r=this[s];t.call(this,i),this.requestUpdate(s,r,e,!0,i)}}throw Error("Unsupported decorator location: "+s)};function ge(e){return(t,i)=>"object"==typeof i?me(e,t,i):((e,t,i)=>{const s=t.hasOwnProperty(i);return t.constructor.createProperty(i,e),s?Object.getOwnPropertyDescriptor(t,i):void 0})(e,t,i)}function ve(e){return ge({...e,state:!0,attribute:!1})}function fe(e,t){return(t,i,s)=>((e,t,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&"object"!=typeof t&&Object.defineProperty(e,t,i),i))(t,i,{get(){return(t=>t.renderRoot?.querySelector(e)??null)(this)}})}const _e="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z",we="M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7Z",be="M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",$e="M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21",xe="M21,17H3V5H21M21,3H3A2,2 0 0,0 1,5V17A2,2 0 0,0 3,19H8V21H16V19H21A2,2 0 0,0 23,17V5A2,2 0 0,0 21,3Z",ye="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",ke="M11.64 5.93H13.07V10.21H11.64M15.57 5.93H17V10.21H15.57M7 2L3.43 5.57V18.43H7.71V22L11.29 18.43H14.14L20.57 12V2M19.14 11.29L16.29 14.14H13.43L10.93 16.64V14.14H7.71V3.43H19.14Z",Ae="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",Se="M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z",Ce="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",Te="M8,5.14V19.14L19,12.14L8,5.14Z",Ee="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",Pe="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",Le="M12,8A4,4 0 0,0 8,12A4,4 0 0,0 12,16A4,4 0 0,0 16,12A4,4 0 0,0 12,8Z",Me="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z",ze="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",Ne="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",Re="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z",He="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",Oe="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";function De(e,t="flag"){return B`<svg class=${t} viewBox="0 0 24 24" aria-hidden="true">
    ${Z`<path fill="currentColor" d=${e}></path>`}
  </svg>`}function Ve(e){return e.length<=8?e:e.replace(/\s+(HD|SD|UHD)$/i,"").slice(0,10)}function Ue(e){return e?e.logo?B`<div class="badge" title=${e.name}>
      <img
        src=${e.logo}
        alt=${e.name}
        loading="lazy"
        referrerpolicy="no-referrer"
        @error=${t=>{const i=t.target.parentElement;i&&(i.textContent=Ve(e.name))}}
      />
    </div>`:B`<div class="badge" title=${e.name}>${Ve(e.name)}</div>`:B`<div class="badge"></div>`}function We(e){if(!e)return G;const t=[];return"recording"===e.rec?t.push(B`<span class="rec-dot" title="REC"></span>`):("scheduled"===e.rec||e.once)&&t.push(B`<span class="rec-dot scheduled"></span>`),e.series&&!e.rec&&t.push(De(be,"flag series")),e.fav&&t.push(De(_e,"flag fav")),e.rem&&t.push(De($e,"flag rem")),t.length?B`<span class="flags">${t}</span>`:G}const je={now_title:"Läuft gerade",for_you_title:"Läuft gerade für dich",next_title:"Als Nächstes",epg_title:"TV-Programm",after:"Danach",then:"Danach",left:"noch {d}",starts_in:"in {d}",since:"seit {t}",live_since:"live seit {t} · {d}",viewers:"{n} Zuschauer",min:"{n} Min.",hours:"{h} Std.",hours_min:"{h} Std. {m} Min.",today:"Heute",tomorrow:"Morgen",yesterday:"Gestern",now:"Jetzt",favorite:"Favorit",series:"Serie aufnehmen",record:"Aufnehmen",remind:"Erinnern",recording:"Aufnahme läuft",scheduled:"Aufnahme geplant",cancel_timer:"Aufnahme löschen",dedup:"Wiederholungen erkennen",dedup_subtitle:"am Episodentitel",dedup_description:"an der Beschreibung",dedup_title:"am Titel",dedup_episode:"an Staffel und Folge",dedup_off:"aus – jede Ausstrahlung aufnehmen",switch_on_tv:"Am TV einschalten",close:"Schließen",nothing_now:"Gerade läuft keine deiner Favoriten.",upcoming_favorites:"Später für dich",running_favorites:"Jetzt für dich",twitch_live:"Live auf Twitch",no_data:"Keine Programmdaten",not_loaded:"TV Planner ist nicht eingerichtet.",updated:"TV Planner wurde aktualisiert. Lade die Seite neu, um die neuen Karten zu sehen.",reload:"Neu laden",read_only:"Nur Administratoren können das ändern.",error:"Fehler",loading:"Lade …",search:"Suchen",no_results:"Nichts gefunden",episode:"Folge",rec_title:"Aufnahmen",rec_all:"Alle",rec_series:"Serien",rec_movies:"Filme",rec_shows:"Sendungen",rec_new:"Neu",rec_planned:"Geplant",rec_failed:"Fehler",rec_folders:"{n} Ordner · {m} Folgen",rec_count_movies:"{n} Filme",rec_count_shows:"{n} Sendungen",rec_episodes:"{n} Folgen",rec_one_episode:"1 Folge",rec_n_new:"{n} neu",rec_new_badge:"neu",rec_last:"zuletzt {d}",rec_recording_now:"Nimmt gerade auf: {t}",rec_stop:"Stoppen",rec_stop_confirm:"Aufnahme jetzt beenden? Das bisher Aufgenommene bleibt erhalten.",rec_group_rule:"Ordner: Serienregel",rec_group_title:"Ordner: Titel",rec_back:"Aufnahmen",rec_mark_all:"Alle als gesehen",rec_mark_seen:"Als gesehen",rec_mark_new:"Als neu",rec_seen:"gesehen",rec_play_on:"Abspielen auf {p}",rec_playing:"Läuft auf {p}",rec_no_players:"Kein DLNA-Abspielgerät gefunden",rec_next:"Nächste Aufnahme: {d}",rec_more_planned:"+ {n} weitere geplant",rec_series_active:"Serienaufnahme aktiv",rec_series_rules:"Serienaufnahmen",rec_all_channels:"alle Sender",rec_not_on_recorder:"nicht in Tvheadend angelegt",rec_external_rule:"in Tvheadend angelegt",rec_stop_series:"Serienaufnahme beenden",rec_stop_series_confirm:"Serienaufnahme „{t}“ beenden? Aufgenommene Folgen bleiben erhalten.",rec_nothing_planned:"Keine Aufnahmen geplant.",rec_empty:"Noch keine Aufnahmen auf dem Medienserver.",rec_no_new:"Keine neuen Aufnahmen.",rec_no_failed:"Keine fehlgeschlagenen Aufnahmen in den letzten 14 Tagen.",rec_not_configured:"Kein Medienserver eingestellt. Einstellungen → Geräte & Dienste → TV Planner → Konfigurieren → Aufnahmen.",rec_server_error:"Medienserver nicht erreichbar: {e}",rec_log_error:"Tvheadend nicht erreichbar, Angaben fehlen: {e}",rec_refresh:"Neu laden",rec_add_series:"Neue Serienaufnahme",rec_add_channel:"Sender",rec_add_placeholder:"Titel, z. B. Tatort*",rec_add_dedup_default:"Standard",rec_add_dedup_std:"Standard ({x})",rec_add_new:"Neue Aufnahme",rec_mode_series:"Serie",rec_mode_once:"Einmal",rec_add_once_placeholder:"Titel, z. B. Der Pate",rec_once_help:"Nimmt die nächste Ausstrahlung auf. Steht sie noch nicht im Programm, wartet der Eintrag und wird bei jeder Programmaktualisierung neu gesucht.",rec_once_next:"Nächste Ausstrahlung: {d} · {c}",rec_once_none:"Noch nicht im Programm. Der Eintrag wartet und wird aufgenommen, sobald die Sendung erscheint.",rec_added_once:"„{t}“ wird aufgenommen: {d}.",rec_added_waiting:"„{t}“ wartet aufs Programm.",rec_waiting:"Wartet aufs Programm",rec_conflict:"Aufnahmekonflikt",rec_conflict_text:"{n} Aufnahmen brauchen {m} Transponder gleichzeitig, es gibt {t} Tuner.",rec_conflict_row:"Zu wenige Tuner",rec_waiting_note:"Wird bei jeder Programmaktualisierung gesucht",rec_waiting_remove:"Nicht mehr suchen",rec_add_create:"Anlegen",rec_add_cancel:"Abbrechen",rec_added:"Serienaufnahme „{t}“ angelegt.",rec_pat_help:"* steht für beliebigen Text: „Tatort*“ nimmt alle Sendungen auf, deren Titel mit „Tatort“ beginnt.",rec_pat_exact:"Nimmt alle Sendungen mit genau dem Titel „{x}“ auf.",rec_pat_prefix:"Nimmt alle Sendungen auf, deren Titel mit „{x}“ beginnt.",rec_pat_suffix:"Nimmt alle Sendungen auf, deren Titel mit „{x}“ endet.",rec_pat_contains:"Nimmt alle Sendungen auf, deren Titel „{x}“ enthält.",rec_pat_pattern:"Nimmt alle Sendungen auf, deren Titel zum Muster „{x}“ passt (* steht für beliebigen Text).",rec_pat_name:"In Tvheadend heißt der Serien-Timer „{x}“.",rec_pats_prefix:"Titel beginnt mit „{x}“",rec_pats_suffix:"Titel endet mit „{x}“",rec_pats_contains:"Titel enthält „{x}“",rec_pats_pattern:"Titel passt zu „{x}“",rec_preview_loading:"Suche im Programm …",rec_preview_none:"Gerade nichts Passendes im Programm. Tvheadend nimmt auf, sobald eine passende Sendung kommt.",rec_preview_found_one:"Im Programm: 1 passende Sendung",rec_preview_found:"Im Programm: {n} passende Sendungen",rec_preview_many:"Das trifft sehr viele Sendungen. Prüfe, ob der Titel genau genug ist.",rec_preview_short:"Zu kurz: Bitte mindestens 3 Buchstaben neben dem *.",e_title:"Titel",e_mode:"Anzeige",e_mode_channels:"Alle Sender",e_mode_for_you:"Für dich (Favoriten + Twitch)",e_channels:"Sender (leer = alle, Reihenfolge per Pfeilen)",e_max_items:"Max. Einträge",e_show_progress:"Fortschritt anzeigen",e_show_next:"Nächste Sendung anzeigen",e_hours_ahead:"Favoriten der nächsten Stunden",e_media_player:"Fernseher (zum Umschalten)",e_tap_action:"Antippen",e_tap_details:"Details öffnen",e_tap_switch:"Am TV einschalten",e_tap_none:"Nichts",e_twitch:"Twitch-Streamer einbeziehen",e_twitch_entities:"Twitch-Sensoren (Reihenfolge = Liste)",e_twitch_todo:"… oder Reihenfolge aus Aufgabenliste",e_twitch_sort:"Sortierung",e_sort_list:"Wie in der Liste",e_sort_viewers:"Zuschauer",e_sort_started:"Live seit",e_sort_name:"Name",e_twitch_max:"Nur die ersten X Streamer",e_times:"Zeitpunkte (next, HH:MM)",e_hour_width:"Breite pro Stunde (px)",e_row_height:"Zeilenhöhe (px)",e_height:"Höhe (px, 0 = automatisch)",e_show_preview:"Vorschau oben anzeigen",e_days:"Tage",e_all:"Alle",e_none:"Keine",e_show_scheduled:"Reiter „Geplant“ anzeigen",e_show_failed:"Reiter „Fehler“ anzeigen",e_group_by:"Ordner bilden nach",e_group_rule:"Serienregel",e_group_title:"Titel",e_players:"Abspielgeräte (leer = alle DLNA-Geräte)"},Fe={now_title:"On now",for_you_title:"On now for you",next_title:"Up next",epg_title:"TV guide",after:"Next",then:"Then",left:"{d} left",starts_in:"in {d}",since:"since {t}",live_since:"live since {t} · {d}",viewers:"{n} viewers",min:"{n} min",hours:"{h} h",hours_min:"{h} h {m} min",today:"Today",tomorrow:"Tomorrow",yesterday:"Yesterday",now:"Now",favorite:"Favorite",series:"Record series",record:"Record",remind:"Remind me",recording:"Recording",scheduled:"Recording scheduled",cancel_timer:"Delete recording",dedup:"Detect repeats",dedup_subtitle:"by episode title",dedup_description:"by description",dedup_title:"by title",dedup_episode:"by season and episode",dedup_off:"off – record every airing",switch_on_tv:"Switch on TV",close:"Close",nothing_now:"None of your favorites is on right now.",upcoming_favorites:"Later for you",running_favorites:"On now for you",twitch_live:"Live on Twitch",no_data:"No programme data",not_loaded:"TV Planner is not set up.",updated:"TV Planner was updated. Reload the page to get the new cards.",reload:"Reload",read_only:"Only administrators can change this.",error:"Error",loading:"Loading …",search:"Search",no_results:"Nothing found",episode:"Episode",rec_title:"Recordings",rec_all:"All",rec_series:"Series",rec_movies:"Movies",rec_shows:"Shows",rec_new:"New",rec_planned:"Scheduled",rec_failed:"Failed",rec_folders:"{n} folders · {m} episodes",rec_count_movies:"{n} movies",rec_count_shows:"{n} shows",rec_episodes:"{n} episodes",rec_one_episode:"1 episode",rec_n_new:"{n} new",rec_new_badge:"new",rec_last:"last {d}",rec_recording_now:"Recording now: {t}",rec_stop:"Stop",rec_stop_confirm:"Stop this recording now? What was recorded so far is kept.",rec_group_rule:"Folders: series rule",rec_group_title:"Folders: title",rec_back:"Recordings",rec_mark_all:"Mark all as seen",rec_mark_seen:"Mark as seen",rec_mark_new:"Mark as new",rec_seen:"seen",rec_play_on:"Play on {p}",rec_playing:"Playing on {p}",rec_no_players:"No DLNA player found",rec_next:"Next recording: {d}",rec_more_planned:"+ {n} more scheduled",rec_series_active:"Series recording active",rec_series_rules:"Series recordings",rec_all_channels:"all channels",rec_not_on_recorder:"not created on Tvheadend",rec_external_rule:"created in Tvheadend",rec_stop_series:"Stop series recording",rec_stop_series_confirm:'Stop the series recording "{t}"? Recorded episodes are kept.',rec_nothing_planned:"No recordings scheduled.",rec_empty:"No recordings on the media server yet.",rec_no_new:"No new recordings.",rec_no_failed:"No failed recordings in the last 14 days.",rec_not_configured:"No media server set. Settings → Devices & services → TV Planner → Configure → Recordings.",rec_server_error:"Media server not reachable: {e}",rec_log_error:"Tvheadend not reachable, details are missing: {e}",rec_refresh:"Reload",rec_add_series:"New series recording",rec_add_channel:"Channel",rec_add_placeholder:"Title, e.g. Doctor Who*",rec_add_dedup_default:"Default",rec_add_dedup_std:"Default ({x})",rec_add_new:"New recording",rec_mode_series:"Series",rec_mode_once:"Once",rec_add_once_placeholder:"Title, e.g. The Godfather",rec_once_help:"Records the next airing. If it is not in the guide yet, the entry waits and is searched again whenever the guide updates.",rec_once_next:"Next airing: {d} · {c}",rec_once_none:"Not in the guide yet. The entry waits and records as soon as the programme appears.",rec_added_once:'"{t}" will be recorded: {d}.',rec_added_waiting:'"{t}" is waiting for the guide.',rec_waiting:"Waiting for the guide",rec_conflict:"Recording conflict",rec_conflict_text:"{n} recordings need {m} transponders at once; there are {t} tuners.",rec_conflict_row:"Not enough tuners",rec_waiting_note:"Searched whenever the guide updates",rec_waiting_remove:"Stop searching",rec_add_create:"Create",rec_add_cancel:"Cancel",rec_added:'Series recording "{t}" created.',rec_pat_help:'* stands for any text: "Doctor Who*" records every programme whose title starts with "Doctor Who".',rec_pat_exact:'Records every programme titled exactly "{x}".',rec_pat_prefix:'Records every programme whose title starts with "{x}".',rec_pat_suffix:'Records every programme whose title ends with "{x}".',rec_pat_contains:'Records every programme whose title contains "{x}".',rec_pat_pattern:'Records every programme whose title matches "{x}" (* stands for any text).',rec_pat_name:'Tvheadend calls the series rule "{x}".',rec_pats_prefix:'title starts with "{x}"',rec_pats_suffix:'title ends with "{x}"',rec_pats_contains:'title contains "{x}"',rec_pats_pattern:'title matches "{x}"',rec_preview_loading:"Searching the guide …",rec_preview_none:"Nothing matching in the guide right now. Tvheadend records as soon as a matching programme comes up.",rec_preview_found_one:"In the guide: 1 matching programme",rec_preview_found:"In the guide: {n} matching programmes",rec_preview_many:"This matches a lot of programmes. Check that the title is specific enough.",rec_preview_short:"Too short: please use at least 3 letters besides the *.",e_title:"Title",e_mode:"Show",e_mode_channels:"All channels",e_mode_for_you:"For you (favorites + Twitch)",e_channels:"Channels (empty = all, order with the arrows)",e_max_items:"Max. items",e_show_progress:"Show progress",e_show_next:"Show next programme",e_hours_ahead:"Favorites of the next hours",e_media_player:"TV (to switch channels)",e_tap_action:"Tap",e_tap_details:"Open details",e_tap_switch:"Switch on TV",e_tap_none:"Nothing",e_twitch:"Include Twitch streamers",e_twitch_entities:"Twitch sensors (order = list)",e_twitch_todo:"… or order from a to-do list",e_twitch_sort:"Sort by",e_sort_list:"List order",e_sort_viewers:"Viewers",e_sort_started:"Live since",e_sort_name:"Name",e_twitch_max:"Only the first X streamers",e_times:"Times (next, HH:MM)",e_hour_width:"Width per hour (px)",e_row_height:"Row height (px)",e_height:"Height (px, 0 = automatic)",e_show_preview:"Show preview on top",e_days:"Days",e_all:"All",e_none:"None",e_show_scheduled:'Show the "Scheduled" tab',e_show_failed:'Show the "Failed" tab',e_group_by:"Build folders by",e_group_rule:"Series rule",e_group_title:"Title",e_players:"Players (empty = all DLNA players)"};function Ie(e,t,i={}){let s=("de"===(e?.locale?.language||e?.language||"en").slice(0,2)?je:Fe)[t]??Fe[t]??t;for(const[e,t]of Object.entries(i))s=s.replace(`{${e}}`,String(t));return s}const Be=o`
  :host {
    --tvp-accent: var(--primary-color, #03a9f4);
    --tvp-fav: var(--tv-planner-favorite-color, #ff5c7a);
    --tvp-rec: var(--tv-planner-recording-color, #f44336);
    --tvp-series: var(--tv-planner-series-color, #ff9800);
    --tvp-reminder: var(--tv-planner-reminder-color, #ffd54f);
    --tvp-now: var(--tv-planner-now-color, #ff5252);
    --tvp-twitch: #9146ff;
    --tvp-muted: var(--secondary-text-color, #9a9ca3);
    --tvp-line: var(--divider-color, rgba(255, 255, 255, 0.08));
    --tvp-surface: color-mix(in srgb, var(--primary-text-color, #fff) 5%, transparent);
    --tvp-surface-2: color-mix(in srgb, var(--primary-text-color, #fff) 9%, transparent);
    display: block;
  }
  ha-card {
    overflow: hidden;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px 6px;
  }
  .header .title {
    font-size: 1.15rem;
    font-weight: 600;
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .header .clock {
    color: var(--tvp-muted);
    font-variant-numeric: tabular-nums;
  }
  .message {
    padding: 16px;
    color: var(--tvp-muted);
  }
  .badge {
    flex: none;
    width: 64px;
    height: 36px;
    border-radius: 8px;
    background: var(--tvp-surface);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: var(--primary-text-color);
    text-align: center;
    line-height: 1.05;
    padding: 2px 4px;
    box-sizing: border-box;
  }
  .badge img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .flags {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    vertical-align: middle;
  }
  .flag {
    width: 14px;
    height: 14px;
    flex: none;
  }
  .flag.fav {
    color: var(--tvp-fav);
  }
  .flag.rec {
    color: var(--tvp-rec);
  }
  .flag.scheduled {
    color: var(--tvp-series);
  }
  .flag.series {
    color: var(--tvp-series);
  }
  .flag.rem {
    color: var(--tvp-reminder);
  }
  .rec-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--tvp-rec);
    display: inline-block;
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--tvp-rec) 30%, transparent);
  }
  .rec-dot.scheduled {
    background: transparent;
    border: 2px solid var(--tvp-series);
    box-shadow: none;
    width: 6px;
    height: 6px;
  }
  .progress {
    height: 4px;
    border-radius: 2px;
    background: var(--tvp-surface-2);
    overflow: hidden;
  }
  .progress > div {
    height: 100%;
    background: var(--tvp-accent);
    border-radius: 2px;
  }
  .muted {
    color: var(--tvp-muted);
  }
  .ellipsis {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  button.chip {
    font: inherit;
    font-size: 0.85rem;
    color: var(--primary-text-color);
    background: var(--tvp-surface);
    border: 1px solid transparent;
    border-radius: 16px;
    padding: 5px 12px;
    cursor: pointer;
    white-space: nowrap;
  }
  button.chip:hover {
    background: var(--tvp-surface-2);
  }
  button.chip[aria-pressed="true"] {
    background: color-mix(in srgb, var(--tvp-accent) 22%, transparent);
    border-color: color-mix(in srgb, var(--tvp-accent) 60%, transparent);
  }
  .clickable {
    cursor: pointer;
  }
`,Ze=new Map;function qe(e){return e.locale?.language||e.language||"en"}function Ge(e,t){const i=function(e){if("server"===e.locale?.time_zone)return e.config.time_zone}(e),s="12"===e.locale?.time_format||"24"!==e.locale?.time_format&&void 0,r=`${qe(e)}|${i}|${s}|${JSON.stringify(t)}`;let n=Ze.get(r);return n||(n=new Intl.DateTimeFormat(qe(e),{...t,timeZone:i,hour12:s}),Ze.set(r,n)),n}function Ke(e,t){return Ge(e,{hour:"2-digit",minute:"2-digit"}).format(1e3*t)}function Je(e,t){const i=Ge(e,{year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric",hourCycle:"h23"}),s={};for(const e of i.formatToParts(1e3*t))"literal"!==e.type&&(s[e.type]=Number(e.value));return 24===s.hour&&(s.hour=0),s}function Xe(e,t){const i=Je(e,t);return Date.UTC(i.year,i.month-1,i.day,i.hour,i.minute,i.second)/1e3-Math.floor(t)}function Ye(e,t,i=0){const s=Je(e,t),r=Date.UTC(s.year,s.month-1,s.day+i)/1e3;let n=r-Xe(e,r);return n=r-Xe(e,n),n}function Qe(e,t,i){const[s,r]=i.split(":").map(e=>Number(e)),n=Je(e,t),a=Date.UTC(n.year,n.month-1,n.day,s||0,r||0)/1e3;let o=a-Xe(e,a);return o=a-Xe(e,o),o}function et(e,t){const i=Math.max(0,Math.round(t/60));if(i<60)return Ie(e,"min",{n:i});const s=Math.floor(i/60),r=i%60;return r?Ie(e,"hours_min",{h:s,m:r}):Ie(e,"hours",{h:s})}function tt(e,t,i){const s=Ye(e,i),r=Ye(e,t),n=Math.round((r-s)/86400);return 0===n?Ie(e,"today"):1===n?Ie(e,"tomorrow"):-1===n?Ie(e,"yesterday"):function(e,t){return Ge(e,{weekday:"short",day:"numeric",month:"numeric"}).format(1e3*t)}(e,t)}function it(){return Math.floor(Date.now()/1e3)}const st=new WeakMap;class rt{static get(e){let t=st.get(e.connection);return t||(t=new rt(e),st.set(e.connection,t)),t.hass=e,t}constructor(e){this.cache=new Map,this.listeners=new Set,this.version=0,this.hass=e}listen(e){return this.listeners.add(e),this.ensureSubscription(),()=>{this.listeners.delete(e)}}ensureSubscription(){this.unsubscribe||(this.unsubscribe=this.hass.connection.subscribeMessage(e=>this.changed(e.what),{type:"tv_planner/subscribe"}),this.unsubscribe.catch(()=>{this.unsubscribe=void 0,setTimeout(()=>{this.listeners.size&&this.ensureSubscription()},3e4)}))}changed(e){this.cache.clear(),(e.includes("epg")||e.includes("reload"))&&(this.infoPromise=void 0),e.includes("reload")&&(this.unsubscribe=void 0,setTimeout(()=>{this.ensureSubscription(),this.notify()},3e3)),this.notify()}notify(){this.version++;for(const e of this.listeners)e()}info(){return this.infoPromise||(this.infoPromise=this.hass.callWS({type:"tv_planner/info"}),this.infoPromise.catch(()=>{this.infoPromise=void 0})),this.infoPromise}programmes(e,t){const i=`${e}-${t}`,s=Date.now()/1e3,r=this.cache.get(i);if(r&&s-r.created<300)return r.promise;const n=this.hass.callWS({type:"tv_planner/programmes",start:e,end:t}).then(e=>e.channels);if(n.catch(()=>this.cache.delete(i)),this.cache.set(i,{promise:n,created:s}),this.cache.size>30){const e=[...this.cache.entries()].sort((e,t)=>e[1].created-t[1].created)[0];this.cache.delete(e[0])}return n}detail(e){return this.hass.callWS({type:"tv_planner/programme",programme_id:e})}search(e){return this.hass.callWS({type:"tv_planner/search",query:e,limit:50})}async addRule(e,t,i){const s={type:"tv_planner/rule/add",rule_type:e,programme_id:t};void 0!==i&&(s.channel=i),await this.hass.callWS(s)}async addSeries(e,t,i){const s={type:"tv_planner/rule/add",rule_type:"series",title:e,channel:t};i&&(s.dedup=i),await this.hass.callWS(s)}addOnce(e,t){return this.hass.callWS({type:"tv_planner/rule/add",rule_type:"once",title:e,channel:t})}previewRule(e,t){const i={type:"tv_planner/rule/preview",title:e};return t&&(i.channel=t),this.hass.callWS(i)}async setDedup(e,t){await this.hass.callWS({type:"tv_planner/rule/update",rule_id:e,dedup:t})}async removeRule(e){await this.hass.callWS({type:"tv_planner/rule/remove",rule_id:e})}async removeTimer(e){await this.hass.callWS({type:"tv_planner/timer/remove",uuid:e})}async stopTimer(e){await this.hass.callWS({type:"tv_planner/timer/stop",uuid:e})}recordings(e=!1){return this.hass.callWS({type:"tv_planner/recordings",refresh:e})}async setWatched(e,t){await this.hass.callWS({type:"tv_planner/recording/watched",ids:e,watched:t})}}const nt=o`
  :host {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    color: var(--primary-text-color, #e1e1e1);
  }
  .backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
  }
  .panel {
    position: relative;
    width: min(560px, calc(100vw - 24px));
    max-height: calc(100vh - 48px);
    overflow: auto;
    background: var(--card-background-color, #1c1d21);
    border-radius: var(--ha-card-border-radius, 16px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
  }
  .close {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 1;
    border: none;
    background: rgba(0, 0, 0, 0.45);
    color: #fff;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .icon {
    width: 20px;
    height: 20px;
    flex: none;
  }
  .image {
    height: 220px;
    background-size: cover;
    background-position: center;
  }
  .body {
    padding: 18px 20px 20px;
  }
  .channel {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 10px;
  }
  .ch-name {
    font-weight: 600;
  }
  h2 {
    margin: 6px 0 2px;
    font-size: 1.4rem;
    line-height: 1.25;
    padding-right: 36px;
  }
  .subtitle {
    font-size: 1.02rem;
    margin-bottom: 4px;
  }
  .meta {
    font-size: 0.9rem;
    margin-bottom: 10px;
  }
  .progress.big {
    height: 5px;
    margin: 8px 0 12px;
  }
  .rec-state {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 6px 0 10px;
    font-weight: 500;
  }
  .desc {
    line-height: 1.5;
    margin: 8px 0 16px;
    white-space: pre-line;
    color: var(--primary-text-color);
    opacity: 0.9;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }
  .action {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font: inherit;
    font-size: 0.9rem;
    padding: 8px 14px;
    border-radius: 20px;
    border: 1px solid var(--tvp-line);
    background: var(--tvp-surface);
    color: var(--primary-text-color);
    cursor: pointer;
  }
  .action:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .action[aria-pressed="true"].fav {
    color: var(--tvp-fav);
    border-color: var(--tvp-fav);
    background: color-mix(in srgb, var(--tvp-fav) 15%, transparent);
  }
  .action[aria-pressed="true"].series {
    color: var(--tvp-series);
    border-color: var(--tvp-series);
    background: color-mix(in srgb, var(--tvp-series) 15%, transparent);
  }
  .action[aria-pressed="true"].once {
    color: var(--tvp-rec);
    border-color: var(--tvp-rec);
    background: color-mix(in srgb, var(--tvp-rec) 15%, transparent);
  }
  .action[aria-pressed="true"].rem {
    color: var(--tvp-reminder);
    border-color: var(--tvp-reminder);
    background: color-mix(in srgb, var(--tvp-reminder) 15%, transparent);
  }
  .action.tv {
    background: var(--tvp-accent);
    border-color: var(--tvp-accent);
    color: var(--text-primary-color, #fff);
  }
  .link {
    border: none;
    background: none;
    color: var(--tvp-accent);
    cursor: pointer;
    font: inherit;
    padding: 0 4px;
  }
  .small {
    font-size: 0.8rem;
    margin-top: 10px;
  }
  .dedup {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 10px;
    margin-top: 12px;
    font-size: 0.85rem;
  }
  .dedup select {
    font: inherit;
    color: var(--primary-text-color, #e1e1e1);
    background: var(--tvp-surface);
    border: 1px solid var(--tvp-line);
    border-radius: 8px;
    padding: 4px 8px;
  }
  .error {
    color: var(--error-color, #f44336);
    margin-top: 10px;
  }
`,at=["subtitle","description","title","episode","off"];function ot(e,t,i){i.number&&e.callService("media_player","play_media",{entity_id:t,media_content_id:i.number,media_content_type:"channel"})}function lt(e,t,i,s){const r=document.createElement("tv-planner-details");r.hass=e,r.programme=t,r.channel=i,r.mediaPlayer=s,document.body.appendChild(r)}let dt=class extends ce{constructor(){super(...arguments),this.busy="",this.error="",this.keyHandler=e=>{"Escape"===e.key&&this.close()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.keyHandler),this.load()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.keyHandler)}async load(){const e=rt.get(this.hass);try{[this.detail,this.info]=await Promise.all([e.detail(this.programme.id),e.info()])}catch(e){this.error=e?.message||Ie(this.hass,"error")}}close(){this.remove()}async toggle(e){const t=rt.get(this.hass),i=this.detail?.f??this.programme.f??{},s=i[e],r={fav:"favorite",series:"series",once:"once",rem:"reminder"}[e];this.busy=e,this.error="";try{s?await t.removeRule(s):"once"===e&&i.dvr?await t.removeTimer(i.dvr):await t.addRule(r,this.programme.id,"fav"===e||"series"===e?null:void 0),this.detail=await t.detail(this.programme.id)}catch(e){this.error=e?.message||Ie(this.hass,"error")}finally{this.busy=""}}async setDedup(e){const t=this.detail?.f?.series;if(!t)return;const i=rt.get(this.hass);this.busy="dedup",this.error="";try{await i.setDedup(t,e),this.detail=await i.detail(this.programme.id)}catch(e){this.error=e?.message||Ie(this.hass,"error")}finally{this.busy=""}}renderDedup(e){const t=this.detail?.dedup;if(!this.detail?.f?.series||!t)return G;const i=e=>Ie(this.hass,`dedup_${e}`);return B`<div class="dedup">
      <span class="muted">${Ie(this.hass,"dedup")}</span>
      ${e?B`<select
            .value=${t}
            ?disabled=${!!this.busy}
            @change=${e=>this.setDedup(e.target.value)}
          >
            ${at.map(e=>B`<option value=${e} ?selected=${e===t}>${i(e)}</option>`)}
          </select>`:B`<span>${i(t)}</span>`}
    </div>`}async cancelTimer(){const e=this.detail?.f?.dvr;if(e){this.busy="timer";try{await rt.get(this.hass).removeTimer(e),this.detail=await rt.get(this.hass).detail(this.programme.id)}catch(e){this.error=e?.message||Ie(this.hass,"error")}finally{this.busy=""}}}render(){const e=this.detail??this.programme,t=this.detail?.channel??this.channel,i=it(),s=e.s<=i&&e.e>i,r=e.e<=i,n=this.detail?.f??e.f??{},a=this.info?.can_edit??!1,o=!!this.detail?.can_record&&!r,l=[e.ep,...(e.c??[]).slice(0,3),et(this.hass,e.e-e.s)].filter(Boolean);return B`
      <div class="backdrop" @click=${()=>this.close()}></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label=${e.t}>
        <button class="close" @click=${()=>this.close()} aria-label=${Ie(this.hass,"close")}>
          ${De(ye,"icon")}
        </button>
        ${e.img?B`<div class="image" style="background-image:url('${e.img}')"></div>`:G}
        <div class="body">
          <div class="channel">
            ${Ue(t)}
            <div>
              <div class="ch-name">${t?.name??""}</div>
              <div class="muted">
                ${tt(this.hass,e.s,i)}, ${Ke(this.hass,e.s)} –
                ${Ke(this.hass,e.e)}
              </div>
            </div>
          </div>
          <h2>${e.t}</h2>
          ${e.st?B`<div class="subtitle">${e.st}</div>`:G}
          <div class="meta muted">${l.join(" · ")}</div>
          ${s?B`<div class="progress big">
                <div style="width:${(i-e.s)/(e.e-e.s)*100}%"></div>
              </div>`:G}
          ${n.rec?B`<div class="rec-state">
                <span class="rec-dot ${"scheduled"===n.rec?"scheduled":""}"></span>
                ${Ie(this.hass,"recording"===n.rec?"recording":"scheduled")}
                ${a&&n.dvr&&!n.once&&!n.series?B`<button class="link" @click=${()=>this.cancelTimer()}>
                      ${Ie(this.hass,"cancel_timer")}
                    </button>`:G}
              </div>`:G}
          ${this.detail?.d?B`<p class="desc">${this.detail.d}</p>`:G}
          <div class="actions">
            ${this.action("fav",_e,Ie(this.hass,"favorite"),!!n.fav,a)}
            ${this.info?.dvr?B`${this.action("series",be,Ie(this.hass,"series"),!!n.series,a&&!!this.detail?.can_record)}
                ${this.action("once",we,Ie(this.hass,"record"),!!n.once||!!n.rec&&!n.series,a&&o)}`:G}
            ${r?G:this.action("rem",$e,Ie(this.hass,"remind"),!!n.rem,a)}
            ${this.mediaPlayer&&t?.number?B`<button
                  class="action tv"
                  @click=${()=>{ot(this.hass,this.mediaPlayer,t),this.close()}}
                >
                  ${De(xe,"icon")}<span>${Ie(this.hass,"switch_on_tv")}</span>
                </button>`:G}
          </div>
          ${this.renderDedup(a)}
          ${!a&&this.info?B`<div class="muted small">${Ie(this.hass,"read_only")}</div>`:G}
          ${this.error?B`<div class="error">${this.error}</div>`:G}
        </div>
      </div>
    `}action(e,t,i,s,r){return B`<button
      class="action ${e}"
      aria-pressed=${s?"true":"false"}
      ?disabled=${!r||!!this.busy}
      @click=${()=>this.toggle(e)}
    >
      ${De(t,"icon")}<span>${i}</span>
    </button>`}};dt.styles=[Be,nt],e([ge({attribute:!1})],dt.prototype,"hass",void 0),e([ge({attribute:!1})],dt.prototype,"programme",void 0),e([ge({attribute:!1})],dt.prototype,"channel",void 0),e([ge({attribute:!1})],dt.prototype,"mediaPlayer",void 0),e([ve()],dt.prototype,"detail",void 0),e([ve()],dt.prototype,"info",void 0),e([ve()],dt.prototype,"busy",void 0),e([ve()],dt.prototype,"error",void 0),dt=e([pe("tv-planner-details")],dt);const ct="0.3.3";let ht=!1;class pt extends ce{constructor(){super(...arguments),this.now=it(),this.loadedWindow="",this.loading=!1,this.reloadPending=!1}setConfig(e){if(!e)throw new Error("Invalid configuration");this.config=e,this.loadedWindow=""}connectedCallback(){super.connectedCallback(),this.timer=window.setInterval(()=>{this.now=it(),this.maybeLoad()},2e4),this.hass&&this.attach()}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this.timer),this.unlisten?.(),this.unlisten=void 0}attach(){if(this.unlisten||!this.hass)return;const e=rt.get(this.hass);this.unlisten=e.listen(()=>this.dataChanged())}dataChanged(){this.loadedWindow="",this.maybeLoad()}willUpdate(e){e.has("hass")&&this.hass&&(this.isConnected&&this.attach(),this.info&&this.loadedWindow||this.maybeLoad())}async maybeLoad(){if(!this.hass||!this.config)return;if(this.loading)return void(this.reloadPending=!0);const e=this.window(),t=e?`${e[0]}-${e[1]}`:"none";if(t===this.loadedWindow&&this.info)return;this.loading=!0;const i=rt.get(this.hass);try{const[a,o]=await Promise.all([i.info(),e?i.programmes(e[0],e[1]):Promise.resolve({})]);this.info=a,this.data=o,s=this,r=this.hass,n=a.version,!ht&&s.isConnected&&n&&n!==ct&&(ct.startsWith("__")||(ht=!0,s.dispatchEvent(new CustomEvent("hass-notification",{bubbles:!0,composed:!0,detail:{message:Ie(r,"updated"),action:{text:Ie(r,"reload"),action:()=>location.reload()},duration:-1,dismissable:!0}})))),this.error=void 0,this.loadedWindow=t}catch(e){this.error="not_loaded"===e?.code?Ie(this.hass,"not_loaded"):e?.message||String(e)}finally{this.loading=!1,this.reloadPending&&(this.reloadPending=!1,this.maybeLoad())}var s,r,n}channels(){const e=this.info?.channels??[],t=this.config.channels;if(!t?.length)return e;const i=new Map(e.map(e=>[e.key,e]));return t.map(e=>i.get(e)).filter(e=>!!e)}channel(e){return this.info?.channels.find(t=>t.key===e)}current(e,t=this.now){return this.data?.[e]?.find(e=>e.s<=t&&e.e>t)}following(e,t){return this.data?.[e]?.find(e=>e.s>=t)}tap(e,t){if(!this.hass)return;const i=this.config.tap_action??"details";"none"!==i&&("switch"===i&&this.config.media_player&&t?.number?ot(this.hass,this.config.media_player,t):lt(this.hass,e,t,this.config.media_player))}renderMessage(){return this.error?B`<div class="message">${this.error}</div>`:this.info?null:B`<div class="message">${Ie(this.hass,"loading")}</div>`}}e([ge({attribute:!1})],pt.prototype,"hass",void 0),e([ve()],pt.prototype,"config",void 0),e([ve()],pt.prototype,"info",void 0),e([ve()],pt.prototype,"data",void 0),e([ve()],pt.prototype,"error",void 0),e([ve()],pt.prototype,"now",void 0);let ut=class extends pt{constructor(){super(...arguments),this.todoFetched=0}static getStubConfig(){return{mode:"channels",show_progress:!0}}static async getConfigElement(){return await Promise.resolve().then(function(){return Nt}),document.createElement("tv-planner-card-editor")}getCardSize(){return Math.min(2+(this.config?.max_items??6),12)}window(){const e=this.now-this.now%3600;return[e-21600,e+3600*(("for_you"===this.config.mode?this.config.hours_ahead??12:4)+1)]}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.todoTimer)}render(){if(!this.config)return G;const e="for_you"===this.config.mode,t=this.config.title??Ie(this.hass,e?"for_you_title":"now_title");return B`<ha-card>
      <div class="header">
        <div class="title">${t}</div>
        <div class="clock">${this.hass?Ke(this.hass,this.now):""}</div>
      </div>
      ${this.renderMessage()??(e?this.renderForYou():this.renderChannels())}
    </ha-card>`}renderChannels(){const e=this.channels().map(e=>({channel:e,programme:this.current(e.key)})).slice(0,this.config.max_items??50);return e.length?B`<div class="list">${e.map(e=>this.row(e.channel,e.programme))}</div>`:B`<div class="message">${Ie(this.hass,"no_data")}</div>`}row(e,t,i){if(!this.hass)return G;const s=t&&!1!==this.config.show_next?this.following(e.key,t.e):void 0,r=t?(this.now-t.s)/(t.e-t.s):0;return B`<div
      class="row ${t?"clickable":""}"
      @click=${()=>t&&this.tap(t,e)}
    >
      ${Ue(e)}
      <div class="main">
        ${t?B`<div class="title-line">
                <span class="ptitle ellipsis">${t.t}</span>${We(t.f)}
              </div>
              <div class="sub ellipsis muted">
                ${i??B`${Ke(this.hass,t.s)} – ${Ke(this.hass,t.e)}`}${t.st?B` · ${t.st}`:G}
              </div>
              ${!1!==this.config.show_progress?B`<div class="progress-line">
                    <div class="progress"><div style="width:${100*Math.min(r,1)}%"></div></div>
                    <span class="left muted">${Ie(this.hass,"left",{d:et(this.hass,t.e-this.now)})}</span>
                  </div>`:G}
              ${s?B`<div class="next ellipsis muted">
                    ${Ie(this.hass,"then")} ${Ke(this.hass,s.s)} · ${s.t}
                  </div>`:G}`:B`<div class="muted">${Ie(this.hass,"no_data")}</div>`}
      </div>
    </div>`}renderForYou(){const e=this.hass,t=[],i=[],s=this.now+3600*(this.config.hours_ahead??12);for(const e of this.channels())for(const r of this.data?.[e.key]??[])(r.f?.fav||r.f?.rem||r.f?.rec||r.f?.once)&&(r.s<=this.now&&r.e>this.now?t.push([e,r]):r.s>this.now&&r.s<s&&i.push([e,r]));i.sort((e,t)=>e[1].s-t[1].s);const r=this.config.max_items??6,n=this.streams(),a=!t.length&&!n.length;return B`
      ${t.length?B`<div class="section">${Ie(e,"running_favorites")}</div>
            <div class="list">${t.slice(0,r).map(([e,t])=>this.row(e,t))}</div>`:G}
      ${n.length?B`<div class="section">${De(ke,"flag twitch")} ${Ie(e,"twitch_live")}</div>
            <div class="list">${n.map(e=>this.streamRow(e))}</div>`:G}
      ${a?B`<div class="message">${Ie(e,"nothing_now")}</div>`:G}
      ${i.length?B`<div class="section">${Ie(e,"upcoming_favorites")}</div>
            <div class="list compact">
              ${i.slice(0,r).map(([t,i])=>B`<div class="later clickable" @click=${()=>this.tap(i,t)}>
                  <span class="time">${Ke(e,i.s)}</span>
                  ${Ue(t)}
                  <span class="ptitle ellipsis">${i.t}</span>
                  ${We(i.f)}
                </div>`)}
            </div>`:G}
    `}twitchCandidates(){const e=this.hass,t=this.config.twitch??{};if(t.entities?.length)return t.entities;const i=Object.keys(e.states).filter(t=>t.startsWith("sensor.")&&("twitch"===e.entities?.[t]?.platform||"channel_picture"in e.states[t].attributes&&"followers"in e.states[t].attributes));if(!t.todo)return i;if(!this.todoOrder)return[];const s=new Map;for(const t of i){const i=String(e.states[t].attributes.friendly_name??"").toLowerCase();s.set(i,t),s.set(t.toLowerCase(),t),s.set(t.split(".")[1].toLowerCase(),t)}return this.todoOrder.map(e=>s.get(e.trim().toLowerCase())).filter(e=>!!e)}async loadTodoOrder(){const e=this.config.twitch?.todo;if(e&&this.hass){this.todoFetched=Date.now();try{const t=await this.hass.callWS({type:"todo/item/list",entity_id:e});this.todoOrder=t.items.filter(e=>"completed"!==e.status).map(e=>e.summary)}catch{this.todoOrder=[]}}}streams(){const e=this.hass,t=this.config.twitch;if(!t||!1===t.show)return[];t.todo&&Date.now()-this.todoFetched>6e4&&(window.clearTimeout(this.todoTimer),this.todoTimer=window.setTimeout(()=>this.loadTodoOrder(),0));let i=this.twitchCandidates().map(t=>e.states[t]).filter(e=>!!e&&"streaming"===e.state).map(e=>({entity:e,name:String(e.attributes.friendly_name??e.entity_id),started:e.attributes.started_at?Date.parse(e.attributes.started_at)/1e3:0,viewers:Number(e.attributes.viewers??0)}));const s=t.sort??"list";return"viewers"===s?i.sort((e,t)=>t.viewers-e.viewers):"started"===s?i.sort((e,t)=>e.started-t.started):"name"===s&&i.sort((e,t)=>e.name.localeCompare(t.name)),t.max&&(i=i.slice(0,t.max)),i}streamRow(e){const t=this.hass,i=e.entity.attributes,s=i.channel_picture||i.entity_picture;return B`<div
      class="row clickable"
      @click=${()=>this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entity.entity_id},bubbles:!0,composed:!0}))}
    >
      <div class="avatar">
        ${s?B`<img src=${s} alt="" referrerpolicy="no-referrer" />`:De(Ae,"flag")}
        <span class="live">LIVE</span>
      </div>
      <div class="main">
        <div class="title-line"><span class="ptitle ellipsis">${e.name}</span></div>
        <div class="sub ellipsis muted">${[i.game,i.title].filter(Boolean).join(" · ")}</div>
        <div class="sub ellipsis muted">
          ${e.started?Ie(t,"live_since",{t:Ke(t,e.started),d:et(t,this.now-e.started)}):G}${e.viewers?B` · ${Ie(t,"viewers",{n:e.viewers})}`:G}
        </div>
      </div>
    </div>`}};ut.styles=[Be,o`
      .list {
        padding: 4px 8px 10px;
      }
      .row {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 8px;
        border-radius: 12px;
      }
      .row.clickable:hover,
      .later.clickable:hover {
        background: var(--tvp-surface);
      }
      .main {
        flex: 1;
        min-width: 0;
      }
      .title-line {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .ptitle {
        font-weight: 600;
        min-width: 0;
      }
      .sub {
        font-size: 0.85rem;
        margin-top: 1px;
      }
      .progress-line {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 6px;
      }
      .progress-line .progress {
        flex: 1;
      }
      .left {
        font-size: 0.78rem;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .next {
        font-size: 0.8rem;
        margin-top: 4px;
      }
      .section {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 10px 16px 2px;
        font-size: 0.78rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--tvp-muted);
      }
      .flag.twitch {
        color: var(--tvp-twitch);
      }
      .avatar {
        position: relative;
        width: 64px;
        height: 36px;
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .avatar img {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
        box-shadow: 0 0 0 2px var(--tvp-twitch);
      }
      .live {
        position: absolute;
        bottom: -4px;
        background: var(--tvp-rec);
        color: #fff;
        font-size: 0.55rem;
        font-weight: 700;
        padding: 0 4px;
        border-radius: 4px;
        letter-spacing: 0.05em;
      }
      .compact .later {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 8px;
        border-radius: 10px;
      }
      .compact .badge {
        width: 48px;
        height: 28px;
      }
      .later .time {
        width: 44px;
        font-variant-numeric: tabular-nums;
        font-weight: 600;
      }
      .later .ptitle {
        flex: 1;
      }
    `],e([ve()],ut.prototype,"todoOrder",void 0),ut=e([pe("tv-planner-now-card")],ut);const mt=["next","20:15","22:00"];let gt=class extends pt{constructor(){super(...arguments),this.selected=0}static getStubConfig(){return{times:mt}}static async getConfigElement(){return await Promise.resolve().then(function(){return Nt}),document.createElement("tv-planner-card-editor")}getCardSize(){return Math.min(2+(this.config?.max_items??6),12)}get times(){const e=(this.config.times??mt).filter(e=>"next"===e||/^\d{1,2}:\d{2}$/.test(e));return e.length?e:mt}target(){const e=this.times[Math.min(this.selected,this.times.length-1)];if("next"===e||!this.hass)return null;let t=Qe(this.hass,this.now,e);return t+7200<this.now&&(t=Qe(this.hass,this.now+86400,e)),t}window(){const e=this.target()??this.now,t=e-e%3600;return[t-21600,t+21600]}pick(e){const t=this.target();if(null===t){const t=this.current(e);return this.following(e,t?t.e:this.now)}return this.current(e,t)??this.following(e,t)}render(){if(!this.config)return G;const e=this.hass,t=this.target();return B`<ha-card>
      <div class="header">
        <div class="title">${this.config.title??Ie(e,"next_title")}</div>
        ${null!==t&&e?B`<div class="clock">${tt(e,t,this.now)}</div>`:G}
      </div>
      ${this.times.length>1?B`<div class="tabs">
            ${this.times.map((t,i)=>B`<button
                class="chip"
                aria-pressed=${i===this.selected?"true":"false"}
                @click=${()=>{this.selected=i,this.maybeLoad()}}
              >
                ${"next"===t?Ie(e,"after"):t}
              </button>`)}
          </div>`:G}
      ${this.renderMessage()??this.renderList()}
    </ha-card>`}renderList(){const e=this.hass,t=this.channels().map(e=>({channel:e,programme:this.pick(e.key)})).filter(e=>e.programme).slice(0,this.config.max_items??50);return t.length?B`<div class="list">
      ${t.map(({channel:t,programme:i})=>{const s=i,r=s.s>this.now?Ie(e,"starts_in",{d:et(e,s.s-this.now)}):"";return B`<div class="row clickable" @click=${()=>this.tap(s,t)}>
          ${Ue(t)}
          <div class="time"><div class="start">${Ke(e,s.s)}</div></div>
          <div class="main">
            <div class="title-line"><span class="ptitle ellipsis">${s.t}</span>${We(s.f)}</div>
            <div class="sub ellipsis muted">
              ${[r,et(e,s.e-s.s),s.st].filter(Boolean).join(" · ")}
            </div>
          </div>
        </div>`})}
    </div>`:B`<div class="message">${Ie(e,"no_data")}</div>`}};gt.styles=[Be,o`
      .tabs {
        display: flex;
        gap: 6px;
        padding: 4px 16px 6px;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .list {
        padding: 2px 8px 10px;
      }
      .row {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 8px;
        border-radius: 12px;
      }
      .row:hover {
        background: var(--tvp-surface);
      }
      .time {
        width: 52px;
        flex: none;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .start {
        font-weight: 700;
        font-size: 1.05rem;
      }
      .main {
        flex: 1;
        min-width: 0;
      }
      .title-line {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .ptitle {
        font-weight: 600;
        min-width: 0;
      }
      .sub {
        font-size: 0.85rem;
        margin-top: 2px;
      }
    `],e([ve()],gt.prototype,"selected",void 0),gt=e([pe("tv-planner-next-card")],gt);const vt=76;let ft=class extends pt{constructor(){super(...arguments),this.day=0,this.searching=!1,this.scrollDay=-1,this.gridLeft=0,this.details=new Map}static getStubConfig(){return{show_preview:!0}}static async getConfigElement(){return await Promise.resolve().then(function(){return Nt}),document.createElement("tv-planner-card-editor")}getCardSize(){return 10}getGridOptions(){return{columns:"full",rows:8,min_rows:4}}get pxPerSecond(){return(this.config.hour_width??240)/3600}get rowHeight(){return this.config.row_height??56}dayStart(){return this.hass?Ye(this.hass,this.now,this.day):this.now}window(){const e=this.dayStart();return[e-14400,e+97200]}updated(e){super.updated(e),e.has("searching")&&this.searching&&this.searchInput?.focus();const t=this.scroller;this.data&&t&&(t===this.scrollEl||(this.scrollEl=t,this.scrollDay!==this.day)?this.scrollDay!==this.day&&(this.scrollDay=this.day,this.scrollToNow(!1)):t.scrollLeft=this.gridLeft)}scrollToNow(e=!0){if(!this.scroller)return;const t=this.dayStart(),i=this.scroller.clientWidth-vt,s=((0===this.day?this.now:t+64800)-t)*this.pxPerSecond-.25*i;this.scroller.scrollTo({left:Math.max(0,s),behavior:e?"smooth":"auto"})}goNow(){this.closeSearch(),0===this.day?this.updateComplete.then(()=>this.scrollToNow()):this.setDay(0)}toggleSearch(){const e=this.searchOpenOnPress??this.searching;this.searchOpenOnPress=void 0,e?this.closeSearch():this.searching=!0}closeSearch(){this.searching&&(this.searching=!1,this.results=void 0)}setDay(e){this.day=e,this.focused=void 0,this.focusDetail=void 0,this.maybeLoad()}focusProgramme(e,t){if(this.focused?.programme.id===e.id)return;if(this.focused={programme:e,channel:t},!1===this.config.show_preview||!this.hass)return;window.clearTimeout(this.previewTimer);const i=this.details.get(e.id);this.focusDetail=i,i||(this.previewTimer=window.setTimeout(async()=>{try{const t=await rt.get(this.hass).detail(e.id);this.details.set(e.id,t),this.focused?.programme.id===e.id&&(this.focusDetail=t)}catch{}},250))}async search(e){if(this.hass)if(e.trim().length<2)this.results=void 0;else try{this.results=await rt.get(this.hass).search(e)}catch{this.results=[]}}render(){if(!this.config)return G;const e=this.hass,t=Math.max(1,Math.min(this.config.days??this.info?.days_ahead??7,14));return B`<ha-card>
      <div class="header">
        <div class="title">${this.config.title??Ie(e,"epg_title")}</div>
        <div class="clock">${e?Ke(e,this.now):""}</div>
      </div>
      <div class="toolbar">
        <button class="chip now-btn" @click=${()=>this.goNow()}>
          ${Ie(e,"now")}
        </button>
        ${this.searching?B`<div class="search">
              <input
                type="search"
                placeholder=${Ie(e,"search")}
                @input=${e=>this.search(e.target.value)}
                @keydown=${e=>{"Escape"===e.key&&(e.stopPropagation(),this.closeSearch())}}
                @blur=${e=>{e.target.value.trim()||this.closeSearch()}}
              />
            </div>`:B`<div class="days">
              ${e?Array.from({length:t},(e,t)=>t).map(t=>B`<button
                      class="chip"
                      aria-pressed=${t===this.day?"true":"false"}
                      @click=${()=>this.setDay(t)}
                    >
                      ${tt(e,Ye(e,this.now,t)+43200,this.now)}
                    </button>`):G}
            </div>`}
        <button
          class="icon-btn"
          aria-label=${this.searching?Ie(e,"close"):Ie(e,"search")}
          title=${this.searching?Ie(e,"close"):Ie(e,"search")}
          aria-pressed=${this.searching?"true":"false"}
          @pointerdown=${()=>this.searchOpenOnPress=this.searching}
          @click=${()=>this.toggleSearch()}
        >
          ${De(this.searching?ye:Oe,"icon")}
        </button>
      </div>
      ${this.renderMessage()??(this.searching&&this.results?this.renderResults():B`${this.renderPreview()}${this.renderGrid()}`)}
    </ha-card>`}renderResults(){const e=this.hass;return this.results?.length?B`<div class="results">
      ${this.results.map(t=>{const i=this.channel(t.ch??"");return B`<div class="result" @click=${()=>this.tap(t,i)}>
          <div class="when">
            <div class="muted small">${tt(e,t.s,this.now)}</div>
            <div class="strong">${Ke(e,t.s)}</div>
          </div>
          ${Ue(i)}
          <div class="main">
            <div class="strong ellipsis">${t.t} ${We(t.f)}</div>
            ${t.st?B`<div class="muted small ellipsis">${t.st}</div>`:G}
          </div>
        </div>`})}
    </div>`:B`<div class="message">${Ie(e,"no_results")}</div>`}renderPreview(){if(!1===this.config.show_preview||!this.hass)return G;let e=this.focused;if(!e){const t=this.channels()[0],i=t?this.current(t.key):void 0;t&&i&&(e={channel:t,programme:i})}if(!e)return B`<div class="preview"></div>`;const t=this.hass,i=this.focusDetail?.id===e.programme.id?this.focusDetail:e.programme,s=i.s<=this.now&&i.e>this.now,r="d"in i?i.d:null,n=[i.ep,i.st].filter(Boolean).join(" · ");return B`<div class="preview" @click=${()=>this.tap(e.programme,e.channel)}>
      ${i.img?B`<div class="pimg" style="background-image:url('${i.img}')"></div>`:G}
      <div class="pmain">
        <div class="pmeta muted">
          <span class="ellipsis">
            ${e.channel.name} · ${tt(t,i.s,this.now)} ${Ke(t,i.s)} –
            ${Ke(t,i.e)} · ${et(t,i.e-i.s)}
          </span>
          ${s?B`<div class="progress pprog"><div style="width:${(this.now-i.s)/(i.e-i.s)*100}%"></div></div>`:G}
        </div>
        <div class="ptitle ellipsis">${i.t} ${We(i.f)}</div>
        ${n?B`<div class="psub ellipsis">${n}</div>`:G}
        ${r?B`<div class="pdesc muted">${r}</div>`:G}
      </div>
    </div>`}renderGrid(){const e=this.hass,t=this.channels();if(!t.length)return B`<div class="message">${Ie(e,"no_data")}</div>`;const i=this.dayStart(),s=i+97200,r=this.pxPerSecond,n=(s-i)*r,a=this.now>=i&&this.now<s?(this.now-i)*r:null,o=[];for(let e=i;e<=s;e+=1800)o.push(e);const l=this.config.height?`${this.config.height}px`:"auto";return B`<div
      class="scroller"
      style="max-height:${l}"
      @scroll=${e=>this.gridLeft=e.target.scrollLeft}
    >
      <div class="canvas" style="width:${n+vt}px">
        <div class="ruler" style="height:${30}px">
          <div class="corner" style="width:${vt}px"></div>
          <div class="ticks" style="width:${n}px">
            ${o.map(t=>{const s=(t-i)*r,n=null!==a&&Math.abs(s-a)<44;return B`<div class="tick ${(t-i)%3600==0?"full":""}" style="left:${s}px">
                ${n?G:B`<span>${Ke(e,t)}</span>`}
              </div>`})}
            ${null!==a?B`<div class="now-bubble" style="left:${a}px">${Ke(e,this.now)}</div>`:G}
          </div>
        </div>
        <div class="rows">
          ${t.map(e=>this.renderRow(e,i,s,r,a))}
          ${null!==a?B`<div class="now-line" style="left:${vt+a}px"></div>`:G}
        </div>
      </div>
    </div>`}renderRow(e,t,i,s,r){const n=this.hass,a=(this.data?.[e.key]??[]).filter(e=>e.e>t&&e.s<i);return B`<div class="row" style="height:${this.rowHeight}px">
      <div class="channel" style="width:${vt}px" title=${e.name}>
        ${Ue(e)}
      </div>
      <div class="cells">
        ${a.map(a=>{const o=(Math.max(a.s,t)-t)*s,l=(Math.min(a.e,i)-t)*s,d=Math.max(l-o,2),c=null!==r&&a.s<=this.now&&a.e>this.now,h=a.e<=this.now,p=c?r-o:0,u=c&&l-r>=110,m=u?p+8:8,g=this.focused?.programme.id===a.id;return B`<button
            class="cell ${c?"running":""} ${h?"past":""} ${g?"focused":""} ${a.f?.fav?"fav":""}"
            style="left:${o}px;width:${d}px"
            title=${`${Ke(n,a.s)} ${a.t}`}
            @mouseenter=${()=>this.focusProgramme(a,e)}
            @focus=${()=>this.focusProgramme(a,e)}
            @click=${()=>this.tap(a,e)}
          >
            ${c?B`<span class="elapsed" style="width:${p}px"></span>`:G}
            ${d>24?B`<span class="inner ${u?"":"sticky"}" style="padding-left:${m}px">
                  <span class="ctitle">${a.t}</span>
                  <span class="ctime">${Ke(n,a.s)} ${We(a.f)}</span>
                </span>`:G}
          </button>`})}
      </div>
    </div>`}};ft.styles=[Be,o`
      .header {
        padding-bottom: 4px;
      }
      .icon-btn {
        border: none;
        background: none;
        color: var(--primary-text-color);
        cursor: pointer;
        padding: 6px;
        border-radius: 50%;
        display: flex;
      }
      .icon-btn[aria-pressed="true"] {
        background: var(--tvp-surface-2);
      }
      .icon {
        width: 20px;
        height: 20px;
      }
      .now-btn {
        background: color-mix(in srgb, var(--tvp-now) 18%, transparent);
        border-color: color-mix(in srgb, var(--tvp-now) 50%, transparent);
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 2px 16px 8px;
      }
      .toolbar > button {
        flex: none;
      }
      .toolbar > .now-btn {
        margin-right: 4px;
      }
      .days {
        flex: 0 1 auto;
        min-width: 0;
        display: flex;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .search {
        flex: 1 1 auto;
        min-width: 0;
      }
      .search input {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        padding: 5px 12px;
        border-radius: 10px;
        border: 1px solid var(--tvp-line);
        background: var(--tvp-surface);
        color: var(--primary-text-color);
      }
      .results {
        padding: 0 8px 10px;
        max-height: 520px;
        overflow: auto;
      }
      .result {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 6px 8px;
        border-radius: 10px;
        cursor: pointer;
      }
      .result:hover {
        background: var(--tvp-surface);
      }
      .result .when {
        width: 64px;
        text-align: right;
      }
      .result .main {
        flex: 1;
        min-width: 0;
      }
      .strong {
        font-weight: 600;
      }
      .small {
        font-size: 0.8rem;
      }
      .preview {
        display: flex;
        gap: 14px;
        margin: 0 12px 10px;
        padding: 12px;
        border-radius: 14px;
        background: var(--tvp-surface);
        cursor: pointer;
        /* Fixed: hovering other programmes or loading details must not resize it. */
        height: 104px;
        overflow: hidden;
      }
      .pimg {
        flex: none;
        height: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 10px;
        background-size: cover;
        background-position: center;
      }
      .pmain {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
      }
      .pmeta {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.8rem;
        line-height: 1.3;
      }
      .pmeta .ellipsis {
        min-width: 0;
      }
      .ptitle {
        font-size: 1.2rem;
        font-weight: 700;
        line-height: 1.35;
        margin: 1px 0;
      }
      .psub {
        font-size: 0.9rem;
        line-height: 1.3;
      }
      .pprog {
        flex: none;
        width: 120px;
      }
      .pdesc {
        font-size: 0.85rem;
        line-height: 1.3;
        margin-top: 3px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      @media (max-width: 600px) {
        .pimg {
          display: none;
        }
      }
      .scroller {
        overflow: auto;
        /* Fill a fixed-height grid cell and scroll inside it. */
        flex: 1 1 auto;
        min-height: 0;
        /* Keep the wide grid from stretching the dashboard column. */
        contain: inline-size;
        position: relative;
        border-top: 1px solid var(--tvp-line);
        overscroll-behavior-x: contain;
      }
      .canvas {
        position: relative;
      }
      .ruler {
        position: sticky;
        top: 0;
        z-index: 4;
        display: flex;
        background: var(--ha-card-background, var(--card-background-color, #1c1d21));
        border-bottom: 1px solid var(--tvp-line);
      }
      .corner {
        position: sticky;
        left: 0;
        z-index: 5;
        flex: none;
        background: inherit;
      }
      .ticks {
        position: relative;
      }
      .tick {
        position: absolute;
        bottom: 0;
        height: 6px;
        border-left: 1px solid var(--tvp-line);
      }
      .tick.full {
        height: 10px;
      }
      .tick span {
        position: absolute;
        bottom: 9px;
        left: 0;
        transform: translateX(-50%);
        font-size: 0.75rem;
        color: var(--tvp-muted);
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .now-bubble {
        position: absolute;
        bottom: 5px;
        transform: translateX(-50%);
        background: var(--tvp-now);
        color: #fff;
        font-size: 0.72rem;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 8px;
        font-variant-numeric: tabular-nums;
        z-index: 2;
      }
      .rows {
        position: relative;
      }
      .row {
        display: flex;
        border-bottom: 1px solid var(--tvp-line);
      }
      .channel {
        position: sticky;
        left: 0;
        z-index: 3;
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--ha-card-background, var(--card-background-color, #1c1d21));
        border-right: 1px solid var(--tvp-line);
      }
      .cells {
        position: relative;
        flex: 1;
      }
      .cell {
        position: absolute;
        top: 3px;
        bottom: 3px;
        box-sizing: border-box;
        border: none;
        margin: 0;
        padding: 0;
        border-radius: 8px;
        background: var(--tvp-surface);
        color: var(--primary-text-color);
        font: inherit;
        text-align: left;
        cursor: pointer;
        overflow: hidden;
        /* clip (not hidden) so the sticky title follows the grid scroller. */
        overflow: clip;
        box-shadow: inset -2px 0 0 var(--ha-card-background, var(--card-background-color, #1c1d21));
      }
      .cell:hover,
      .cell.focused,
      .cell:focus-visible {
        background: var(--tvp-surface-2);
        outline: none;
      }
      .cell.focused {
        box-shadow: inset 0 0 0 2px var(--tvp-accent);
      }
      .cell.running {
        background: color-mix(in srgb, var(--tvp-accent) 16%, transparent);
      }
      .cell.past {
        opacity: 0.55;
      }
      .cell.fav::before {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: var(--tvp-fav);
      }
      .elapsed {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.06);
        pointer-events: none;
      }
      .inner {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: center;
        height: 100%;
        padding-right: 8px;
        min-width: 0;
        box-sizing: border-box;
      }
      .inner.sticky {
        position: sticky;
        left: ${a(vt)}px;
        width: fit-content;
        max-width: 100%;
      }
      .ctitle {
        font-weight: 600;
        font-size: 0.88rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ctime {
        font-size: 0.75rem;
        color: var(--tvp-muted);
        white-space: nowrap;
        display: flex;
        gap: 6px;
        align-items: center;
        font-variant-numeric: tabular-nums;
      }
      .now-line {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        margin-left: -1px;
        background: var(--tvp-now);
        z-index: 2;
        pointer-events: none;
        box-shadow: 0 0 6px color-mix(in srgb, var(--tvp-now) 60%, transparent);
      }
      @media (max-width: 600px) {
        .pimg {
          display: none;
        }
      }
    `],e([ve()],ft.prototype,"day",void 0),e([ve()],ft.prototype,"focused",void 0),e([ve()],ft.prototype,"focusDetail",void 0),e([ve()],ft.prototype,"searching",void 0),e([ve()],ft.prototype,"results",void 0),e([fe(".scroller")],ft.prototype,"scroller",void 0),e([fe(".search input")],ft.prototype,"searchInput",void 0),ft=e([pe("tv-planner-epg-card")],ft);const _t=/^(filme?|films?|movies?|kino|spielfilme?)$/i;function wt(e){return e.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim()}function bt(e){if(e.folder.length&&_t.test(e.folder[0]))return!0;if(e.episode||e.series)return!1;const t=e.start&&e.stop?(e.stop-e.start)/60:0;return t>=75||function(e){return(e.genre??[]).some(e=>e>=16&&e<=31)}(e)&&t>=60}function $t(e){const t=e.replace(/\s+/g," ").trim(),i=t.replace(/^[\s*]+|[\s*]+$/g,""),s=i.includes("*"),r=t.startsWith("*"),n=t.endsWith("*");return s||!i?{kind:"pattern",text:t}:r&&n?{kind:"contains",text:i}:n?{kind:"prefix",text:i}:r?{kind:"suffix",text:i}:{kind:"exact",text:i}}function xt(e,t){return"title"===t?[`t:${wt(e.title)}`,e.title]:e.series?[`s:${e.series}`,e.series_title?(i=e.series_title,i.replace(/^[\s*]+|[\s*]+$/g,"")||i):e.title]:e.folder.length>=2?[`f:${e.folder.join("/")}`,e.folder[e.folder.length-1]]:null;var i}function yt(e){return[...e].sort((e,t)=>(t.start??0)-(e.start??0))}function kt(e,t,i,s){const r=yt(s),n=new Set(r.map(e=>e.series??"")),a=new Set(r.map(e=>e.channel??e.channel_name??"")),o=r[0];return{key:e,kind:t,title:i,items:r,latest:o?.start??0,unseen:r.filter(e=>!e.watched).length,series:1===n.size?o.series??null:null,channel:1===a.size?o.channel??null:null,channelName:1===a.size?o.channel_name??null:null,image:r.find(e=>e.image)?.image??null}}function At(e){if(!e)return"";const t=e.match(/(\d+)\D+?(\d+)/);if(t&&/season|staffel|^s\d/i.test(e))return`S${Number(t[1])} E${Number(t[2])}`;const i=e.match(/(?:episode|folge|^e)\D*(\d+)/i);return i?`E${Number(i[1])}`:e}function St(e,t){if(e)return`background-image:url('${encodeURI(e).replace(/'/g,"%27")}')`;const i=function(e){let t=0;for(const i of e)t=(31*t+i.charCodeAt(0))%360;return t}(t);return`background-image:linear-gradient(135deg, hsl(${i} 45% 34%), hsl(${(i+40)%360} 40% 18%))`}function Ct(e,t){return e.states[t]?.attributes?.friendly_name??t}let Tt=class extends ce{constructor(){super(...arguments),this.players=[],this.busy=!1,this.error="",this.message="",this.keyHandler=e=>{"Escape"===e.key&&this.remove()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.keyHandler)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.keyHandler)}async play(e){this.busy=!0,this.error="";try{await this.hass.callService("media_player","play_media",{entity_id:e,media_content_id:this.item.uri,media_content_type:this.item.type}),this.message=Ie(this.hass,"rec_playing",{p:Ct(this.hass,e)})}catch(e){this.error=e?.message||Ie(this.hass,"error")}finally{this.busy=!1}}async setWatched(e){this.busy=!0,this.error="";try{await rt.get(this.hass).setWatched([this.item.id],e),this.item={...this.item,watched:e}}catch(e){this.error=e?.message||Ie(this.hass,"error")}finally{this.busy=!1}}render(){const e=this.hass,t=this.item,i=it(),s=null!=t.start?`${tt(e,t.start,i)}, ${Ke(e,t.start)}${t.stop?` – ${Ke(e,t.stop)}`:""}`:"",r=[At(t.episode),t.year?String(t.year):"",t.start&&t.stop?et(e,t.stop-t.start):""].filter(Boolean),n=this.channel?.name??t.channel_name??"";return B`
      <div class="backdrop" @click=${()=>this.remove()}></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label=${t.title}>
        <button class="close" @click=${()=>this.remove()} aria-label=${Ie(e,"close")}>
          ${De(ye,"icon")}
        </button>
        <div class="image" style=${St(t.image,t.series_title||t.title)}></div>
        <div class="body">
          ${n||s?B`<div class="channel">
                ${this.channel?Ue(this.channel):G}
                <div>
                  <div class="ch-name">${n}</div>
                  <div class="muted">${s}</div>
                </div>
              </div>`:G}
          <h2>${t.title}</h2>
          ${t.subtitle?B`<div class="subtitle">${t.subtitle}</div>`:G}
          ${r.length?B`<div class="meta muted">${r.join(" · ")}</div>`:G}
          ${t.description?B`<p class="desc">${t.description}</p>`:G}
          <div class="path muted">${[...t.folder,t.title].join(" / ")}</div>
          <div class="actions">
            ${this.players.map(t=>B`<button
                class="action tv"
                ?disabled=${this.busy||"unavailable"===e.states[t]?.state}
                @click=${()=>this.play(t)}
              >
                ${De(Te,"icon")}<span>${Ie(e,"rec_play_on",{p:Ct(e,t)})}</span>
              </button>`)}
            <button class="action" ?disabled=${this.busy} @click=${()=>this.setWatched(!t.watched)}>
              ${De(t.watched?Le:Pe,"icon")}
              <span>${Ie(e,t.watched?"rec_mark_new":"rec_mark_seen")}</span>
            </button>
          </div>
          ${this.players.length?G:B`<div class="muted small">${Ie(e,"rec_no_players")}</div>`}
          ${this.message?B`<div class="ok">${this.message}</div>`:G}
          ${this.error?B`<div class="error">${this.error}</div>`:G}
        </div>
      </div>
    `}};Tt.styles=[Be,nt,o`
      .image {
        height: 200px;
      }
      .path {
        font-size: 0.8rem;
        margin: 4px 0 6px;
        word-break: break-word;
      }
      .ok {
        color: var(--success-color, #4caf50);
        margin-top: 10px;
      }
    `],e([ge({attribute:!1})],Tt.prototype,"hass",void 0),e([ge({attribute:!1})],Tt.prototype,"item",void 0),e([ge({attribute:!1})],Tt.prototype,"channel",void 0),e([ge({attribute:!1})],Tt.prototype,"players",void 0),e([ve()],Tt.prototype,"busy",void 0),e([ve()],Tt.prototype,"error",void 0),e([ve()],Tt.prototype,"message",void 0),Tt=e([pe("tv-planner-recording")],Tt);const Et=["subtitle","description","title","episode","off"],Pt="tv-planner-recordings-group";let Lt,Mt=class extends pt{constructor(){super(...arguments),this.tab="all",this.searching=!1,this.query="",this.groupMode="rule",this.busy="",this.adding=!1,this.addMode="series",this.newTitle="",this.newChannel="",this.newDedup="",this.previewLoading=!1,this.addError="",this.added="",this.recLoading=!1,this.recPending=!1,this.recLoadedAt=0,this.previewSeq=0}static getStubConfig(){return{}}static async getConfigElement(){return await Promise.resolve().then(function(){return Nt}),document.createElement("tv-planner-card-editor")}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:8,min_rows:4}}setConfig(e){super.setConfig(e);const t=window.localStorage?.getItem(Pt);this.groupMode="rule"===t||"title"===t?t:e.group_by??"rule"}window(){return null}dataChanged(){super.dataChanged(),this.loadRecordings()}willUpdate(e){super.willUpdate(e),e.has("hass")&&this.hass&&!this.rec&&!this.recLoading&&this.loadRecordings(),e.has("now")&&this.rec&&this.now-this.recLoadedAt>300&&this.loadRecordings()}updated(e){super.updated(e),e.has("searching")&&this.searching&&this.searchInput?.focus()}async loadRecordings(e=!1){if(this.hass)if(this.recLoading)this.recPending=!0;else{this.recLoading=!0;try{this.rec=await rt.get(this.hass).recordings(e),this.recError=void 0}catch(e){this.recError="not_loaded"===e?.code?Ie(this.hass,"not_loaded"):e?.message||String(e)}finally{this.recLoading=!1,this.recLoadedAt=this.now,this.recPending&&(this.recPending=!1,this.loadRecordings())}}}players(){if(this.config.players?.length)return this.config.players;const e=this.hass?.entities??{};return Object.values(e).filter(e=>"dlna_dmr"===e.platform&&e.entity_id.startsWith("media_player.")).map(e=>e.entity_id).sort()}setGroupMode(e){this.groupMode=e,this.folder=void 0,window.localStorage?.setItem(Pt,e)}setTab(e){this.tab=e,this.folder=void 0}toggleSearch(){const e=this.searchOpenOnPress??this.searching;this.searchOpenOnPress=void 0,this.searching=!e,e&&(this.query="")}open(e){this.hass&&function(e,t,i,s){const r=document.createElement("tv-planner-recording");r.hass=e,r.item=t,r.channel=i,r.players=s,document.body.appendChild(r)}(this.hass,e,e.channel?this.channel(e.channel):void 0,this.players())}async run(e,t){this.busy=e;try{await t(),await this.loadRecordings()}catch(e){window.alert(e?.message||Ie(this.hass,"error"))}finally{this.busy=""}}store(){return rt.get(this.hass)}canAdd(){return!!this.rec?.dvr&&!!this.rec.can_edit}startAdd(e=this.addMode){this.addMode=e,this.tab="planned",this.folder=void 0,this.searching=!1,this.query="",this.adding=!0,this.addError="",this.added="",this.updateComplete.then(()=>this.addInput?.focus())}cancelAdd(){window.clearTimeout(this.previewTimer),this.previewSeq++,this.adding=!1,this.newTitle="",this.newChannel="",this.newDedup="",this.rulePreview=void 0,this.previewLoading=!1,this.addError=""}schedulePreview(){if(window.clearTimeout(this.previewTimer),this.previewSeq++,!this.newTitle.replace(/\*/g,"").trim())return this.rulePreview=void 0,void(this.previewLoading=!1);this.previewLoading=!0,this.previewTimer=window.setTimeout(()=>this.loadPreview(),350)}async loadPreview(){const e=++this.previewSeq;try{const t=await this.store().previewRule(this.newTitle.trim(),this.newChannel||null);e===this.previewSeq&&(this.rulePreview=t)}catch(t){e===this.previewSeq&&(this.rulePreview=void 0,this.addError=t?.message||Ie(this.hass,"error"))}finally{e===this.previewSeq&&(this.previewLoading=!1)}}async submitAdd(){const e=this.newTitle.replace(/\s+/g," ").trim(),t=this.hass;if(t&&e.replace(/\*/g,"").trim()&&!this.busy&&!this.rulePreview?.too_short){this.busy="add",this.addError="";try{if("once"===this.addMode){const i=await this.store().addOnce(e,this.newChannel||null),s=i.channel?this.channel(i.channel)?.name:void 0;this.cancelAdd(),this.added=i.waiting||null==i.start?Ie(t,"rec_added_waiting",{t:e}):Ie(t,"rec_added_once",{t:e,d:[`${tt(t,i.start,this.now)} ${Ke(t,i.start)}`,s].filter(Boolean).join(" · ")})}else await this.store().addSeries(e,this.newChannel||null,this.newDedup||void 0),this.cancelAdd(),this.added=Ie(t,"rec_added",{t:e});await this.loadRecordings(!0)}catch(e){this.addError=e?.message||Ie(this.hass,"error")}finally{this.busy=""}}}render(){if(!this.config)return G;const e=this.hass,t=this.rec,i=t?function(e,t){const i=new Map,s=[];for(const r of e){const e=xt(r,t);if(!e){s.push(r);continue}const n=i.get(e[0])??{title:e[1],items:[]};n.items.push(r),i.set(e[0],n)}const r=[];for(const[e,n]of i){const i=1===n.items.length?n.items[0]:null;"title"===t&&i&&!i.episode&&!i.series&&i.folder.length<2?s.push(i):r.push(kt(e,"folder",n.title,n.items))}r.sort((e,t)=>t.latest-e.latest);for(const e of yt(s))r.push(kt(`i:${e.id}`,bt(e)?"movie":"show",e.title,[e]));return r}(t.items,this.groupMode):[],s=this.folder?i.find(e=>e.key===this.folder):void 0,r=this.config.height?`max-height:${this.config.height}px`:"";return B`<ha-card>
      <div class="header">
        <div class="title">${this.config.title??Ie(e,"rec_title")}</div>
        ${this.canAdd()?B`<button
              class="icon-btn"
              title=${Ie(e,"rec_add_series")}
              aria-label=${Ie(e,"rec_add_series")}
              @click=${()=>this.startAdd()}
            >
              ${De(Ee,"icon")}
            </button>`:G}
        <button
          class="icon-btn"
          title=${Ie(e,"rec_refresh")}
          aria-label=${Ie(e,"rec_refresh")}
          @click=${()=>this.loadRecordings(!0)}
        >
          ${De(ze,"icon")}
        </button>
      </div>
      ${t?this.renderRunning(t):G}
      ${s?this.renderFolderBar(s):this.renderToolbar(t,i)}
      <div class="content" style=${r}>${this.renderContent(t,i,s)}</div>
    </ha-card>`}renderContent(e,t,i){const s=this.hass;if(this.recError)return B`<div class="message">${this.recError}</div>`;if(!e)return B`<div class="message">${Ie(s,"loading")}</div>`;const r=[];if(e.log_error&&r.push(B`<div class="note">${Ie(s,"rec_log_error",{e:e.log_error})}</div>`),"planned"===this.tab)return B`${this.renderPlanned(e)}`;if("failed"===this.tab)return this.renderFailed(e);if(!e.configured)return B`<div class="message">${Ie(s,"rec_not_configured")}</div>`;if(e.error)return B`<div class="message">${Ie(s,"rec_server_error",{e:e.error})}</div>`;if(i)return B`${r}${this.renderFolder(i,e)}`;if(this.searching&&this.query.trim()){const t=e.items.filter(e=>function(e,t){const i=wt(t);return!i||[e.title,e.subtitle,e.description,e.channel_name,e.series_title].filter(Boolean).some(e=>wt(String(e)).includes(i))}(e,this.query));return t.sort((e,t)=>(t.start??0)-(e.start??0)),t.length?B`${r}<div class="list">${t.map(e=>this.renderRow(e,!0))}</div>`:B`<div class="message">${Ie(s,"no_results")}</div>`}if(!e.items.length)return B`${r}<div class="message">${Ie(s,"rec_empty")}</div>`;if("new"===this.tab){const t=e.items.filter(e=>!e.watched).sort((e,t)=>(t.start??0)-(e.start??0));return t.length?B`${r}<div class="list">${t.map(e=>this.renderRow(e,!0))}</div>`:B`<div class="message">${Ie(s,"rec_no_new")}</div>`}const n=t.filter(e=>"folder"===e.kind),a=t.filter(e=>"movie"===e.kind),o=t.filter(e=>"show"===e.kind),l=n.reduce((e,t)=>e+t.items.length,0);return B`${r}
    ${"movies"!==this.tab&&n.length?this.renderSection(Ie(s,"rec_series"),Ie(s,"rec_folders",{n:n.length,m:l}),n):G}
    ${"series"!==this.tab&&a.length?this.renderSection(Ie(s,"rec_movies"),Ie(s,"rec_count_movies",{n:a.length}),a):G}
    ${"series"!==this.tab&&o.length?this.renderSection(Ie(s,"rec_shows"),Ie(s,"rec_count_shows",{n:o.length}),o):G}`}renderToolbar(e,t){const i=this.hass,s=e?.items.filter(e=>!e.watched).length??0,r=e?.upcoming.length??0,n=e?.failed.length??0,a=e?.conflicts?.length??0,o=[["all",Ie(i,"rec_all"),null],["series",Ie(i,"rec_series"),null],["movies",Ie(i,"rec_movies"),null],["new",Ie(i,"rec_new"),s||null]];!1!==this.config.show_scheduled&&e?.dvr&&o.push(["planned",Ie(i,"rec_planned"),r||null]),!1!==this.config.show_failed&&n&&o.push(["failed",Ie(i,"rec_failed"),n]);const l=!["planned","failed"].includes(this.tab),d=t.some(e=>"folder"===e.kind)||"title"===this.groupMode;return B`<div class="toolbar">
      ${this.searching?B`<div class="search">
            <input
              type="search"
              placeholder=${Ie(i,"search")}
              .value=${this.query}
              @input=${e=>this.query=e.target.value}
              @keydown=${e=>{"Escape"===e.key&&(e.stopPropagation(),this.searching=!1,this.query="")}}
              @blur=${e=>{e.target.value.trim()||(this.searching=!1)}}
            />
          </div>`:B`<div class="tabs">
            ${o.map(([e,t,s])=>B`<button
                class="chip ${"failed"===e?"bad":""} ${"planned"===e&&a?"warn":""}"
                aria-pressed=${this.tab===e?"true":"false"}
                title=${"planned"===e&&a?Ie(i,"rec_conflict"):G}
                @click=${()=>this.setTab(e)}
              >
                ${"planned"===e&&a?De(Re,"icon small"):G}${t}${null!=s?B`<span class="count">${s}</span>`:G}
              </button>`)}
          </div>`}
      <div class="actions">
      ${l&&!this.searching&&e?.items.length&&d?B`<button
            class="chip group"
            title=${Ie(i,"rule"===this.groupMode?"rec_group_rule":"rec_group_title")}
            @click=${()=>this.setGroupMode("rule"===this.groupMode?"title":"rule")}
          >
            ${De(Me,"icon small")}
            <span>${Ie(i,"rule"===this.groupMode?"e_group_rule":"e_group_title")}</span>
          </button>`:G}
      ${l?B`<button
            class="icon-btn"
            aria-label=${this.searching?Ie(i,"close"):Ie(i,"search")}
            title=${this.searching?Ie(i,"close"):Ie(i,"search")}
            aria-pressed=${this.searching?"true":"false"}
            @pointerdown=${()=>this.searchOpenOnPress=this.searching}
            @click=${()=>this.toggleSearch()}
          >
            ${De(this.searching?ye:Oe,"icon")}
          </button>`:G}
      </div>
    </div>`}renderRunning(e){const t=this.hass,i=e.upcoming.filter(e=>"recording"===e.status);return i.length?i.map(i=>{const s=i.channel?this.channel(i.channel):void 0,r=Math.min(100,Math.max(0,(this.now-i.start)/Math.max(i.stop-i.start,1)*100));return B`<div class="running">
        <span class="rec-dot"></span>
        <div class="rmain">
          <div class="strong ellipsis">${Ie(t,"rec_recording_now",{t:i.title})}</div>
          <div class="muted small ellipsis">
            ${[s?.name??i.channel_name,`${Ke(t,i.start)} – ${Ke(t,i.stop)}`,Ie(t,"left",{d:et(t,i.stop-this.now)})].filter(Boolean).join(" · ")}
          </div>
          <div class="progress rec"><div style="width:${r}%"></div></div>
        </div>
        ${e.can_edit?B`<button
              class="chip"
              ?disabled=${!!this.busy}
              @click=${()=>{window.confirm(Ie(t,"rec_stop_confirm"))&&this.run(`stop:${i.uuid}`,()=>this.store().stopTimer(i.uuid))}}
            >
              ${Ie(t,"rec_stop")}
            </button>`:G}
      </div>`}):G}renderSection(e,t,i){return B`<div class="section">
        <span class="stitle">${e}</span><span class="muted">${t}</span>
      </div>
      <div class="grid">${i.map(e=>this.renderTile(e))}</div>`}renderTile(e){const t=this.hass,i=e.items[0],s=e.channel?this.channel(e.channel):void 0,r=s?.name??e.channelName,n="folder"===e.kind;let a;a=n?e.latest?Ie(t,"rec_last",{d:tt(t,e.latest,this.now)}):"":[i.year?String(i.year):"",i.start?tt(t,i.start,this.now):"",i.start&&i.stop?et(t,i.stop-i.start):""].filter(Boolean).join(" · ");const o=1===e.items.length?Ie(t,"rec_one_episode"):Ie(t,"rec_episodes",{n:e.items.length});return B`<button
      class="tile ${n?"folder":""}"
      @click=${()=>n?this.folder=e.key:this.open(i)}
    >
      <div class="thumb" style=${St(e.image,e.title)}>
        ${r?B`<span class="tag ch">${r}</span>`:G}
        ${n?B`<span class="tag count">${o}</span>`:G}
        ${e.unseen?B`<span class="tag new">${n?Ie(t,"rec_n_new",{n:e.unseen}):Ie(t,"rec_new_badge")}</span>`:G}
      </div>
      <div class="tt ellipsis">${e.title}</div>
      <div class="tm muted ellipsis">${a}</div>
    </button>`}renderRow(e,t){const i=this.hass,s=At(e.episode),r=t?e.title:e.subtitle||e.title,n=t?e.subtitle||e.description:e.watched?Ie(i,"rec_seen"):e.description;return B`<button class="row ${e.watched?"seen":""}" @click=${()=>this.open(e)}>
      <span class="state">${e.watched?De(Pe,"icon small"):B`<span class="new-dot"></span>`}</span>
      <div class="rthumb" style=${St(e.image,e.series_title||e.title)}></div>
      <div class="rmain">
        <div class="rt ellipsis">${s?B`<span class="ep">${s}</span>`:G}${r}</div>
        ${n?B`<div class="rd muted ellipsis">${n}</div>`:G}
      </div>
      <div class="rwhen muted">
        ${e.start?B`<div>${tt(i,e.start,this.now)} ${Ke(i,e.start)}</div>`:G}
        ${e.start&&e.stop?B`<div>${et(i,e.stop-e.start)}</div>`:G}
      </div>
    </button>`}renderFolderBar(e){return B`<div class="toolbar">
      <button class="crumb" @click=${()=>this.folder=void 0}>
        ${De(Ne,"icon")}<span>${Ie(this.hass,"rec_back")}</span>
        <span class="muted ellipsis">/ ${e.title}</span>
      </button>
    </div>`}renderFolder(e,t){const i=this.hass,s=e.series?t.series.find(t=>t.id===e.series):void 0,r=e.series?t.upcoming.filter(t=>t.series===e.series):[],n=e.channel?this.channel(e.channel):void 0,a=[1===e.items.length?Ie(i,"rec_one_episode"):Ie(i,"rec_episodes",{n:e.items.length}),e.unseen?Ie(i,"rec_n_new",{n:e.unseen}):"",n?.name??e.channelName??""].filter(Boolean);return B`<div class="fhead">
        <div class="fthumb" style=${St(e.image,e.title)}></div>
        <div class="finfo">
          <div class="ftitle">${e.title}</div>
          <div class="muted">${a.join(" · ")}</div>
          ${s?B`<div class="rule">${this.ruleSummary(s)}</div>`:G}
          <div class="factions">
            ${e.unseen?B`<button
                  class="chip"
                  ?disabled=${!!this.busy}
                  @click=${()=>this.run("seen",()=>this.store().setWatched(e.items.map(e=>e.id),!0))}
                >
                  ${Ie(i,"rec_mark_all")}
                </button>`:G}
            ${s?.rule&&t.can_edit?B`<button
                  class="chip"
                  ?disabled=${!!this.busy}
                  @click=${()=>this.stopSeries(s)}
                >
                  ${Ie(i,"rec_stop_series")}
                </button>`:G}
          </div>
        </div>
      </div>
      ${r.length?B`<div class="next">
            ${De(He,"icon small")}
            <span class="ellipsis"
              >${Ie(i,"rec_next",{d:`${tt(i,r[0].start,this.now)} ${Ke(i,r[0].start)}`})}${r[0].subtitle?` · ${r[0].subtitle}`:""}</span
            >
            ${r.length>1?B`<span class="muted more">${Ie(i,"rec_more_planned",{n:r.length-1})}</span>`:G}
          </div>`:G}
      <div class="list">${e.items.map(e=>this.renderRow(e,!1))}</div>`}ruleSummary(e){const t=this.hass,i=e.channel?this.channel(e.channel)?.name??e.channel:Ie(t,"rec_all_channels"),s=[Ie(t,"rec_series_active"),i];return e.dedup&&s.push(`${Ie(t,"dedup")}: ${Ie(t,`dedup_${e.dedup}`)}`),s.join(" · ")}stopSeries(e){e.rule&&window.confirm(Ie(this.hass,"rec_stop_series_confirm",{t:e.title}))&&this.run(`rule:${e.rule}`,()=>this.store().removeRule(e.rule))}renderPlanned(e){const t=this.hass,i=new Map;for(const s of e.upcoming){const e=Ye(t,s.start);i.set(e,[...i.get(e)??[],s])}const s=e.conflicts??[],r=new Set(s.flatMap(e=>e.uuids));return B`${this.adding?this.renderAddForm():G}
      ${this.added?B`<div class="ok-note">${this.added}</div>`:G}
      ${s.map(i=>B`<div class="conflict" role="alert">
          ${De(Re,"icon")}
          <div>
            <div>
              <b>${Ie(t,"rec_conflict")}</b> · ${tt(t,i.start,this.now)}
              ${Ke(t,i.start)}–${Ke(t,i.stop)}
            </div>
            <div class="muted">
              ${Ie(t,"rec_conflict_text",{n:i.uuids.length,m:i.transponders,t:e.tuners??"?"})}
            </div>
          </div>
        </div>`)}
      ${e.upcoming.length?[...i.entries()].map(([e,i])=>B`<div class="section">
                <span class="stitle">${tt(t,e+43200,this.now)}</span>
              </div>
              <div class="list">${i.map(e=>this.renderPlannedRow(e,r.has(e.uuid)))}</div>`):B`<div class="message">${e.dvr_error??Ie(t,"rec_nothing_planned")}</div>`}
      ${e.waiting?.length?B`<div class="section">
              <span class="stitle">${Ie(t,"rec_waiting")}</span>
              <span class="muted">${e.waiting.length}</span>
            </div>
            <div class="list">${e.waiting.map(t=>this.renderWaiting(t,e))}</div>`:G}
      ${e.dvr||e.series.length?B`<div class="section">
              <span class="stitle">${Ie(t,"rec_series_rules")}</span>
              ${e.series.length?B`<span class="muted">${e.series.length}</span>`:G}
              ${this.canAdd()&&!this.adding?B`<button
                    class="chip add-chip"
                    title=${Ie(t,"rec_add_series")}
                    aria-label=${Ie(t,"rec_add_series")}
                    @click=${()=>this.startAdd("series")}
                  >
                    ${De(Ee,"icon small")}<span>${Ie(t,"rec_add_series")}</span>
                  </button>`:G}
            </div>
            ${e.series.length?B`<div class="list">${e.series.map(t=>this.renderSeriesRule(t,e))}</div>`:G}`:G}`}renderAddForm(){const e=this.hass,t=$t(this.newTitle),i=!!this.newTitle.replace(/\*/g,"").trim(),s=this.rulePreview,r=!!s?.too_short,n=Ie(e,"dedup"),a="once"===this.addMode,o=s?.items.find(e=>e.s>this.now),l=t=>B`<button
        class="chip"
        aria-pressed=${this.addMode===t?"true":"false"}
        @click=${()=>{this.addMode=t,this.addError="",this.addInput?.focus()}}
      >
        ${De("series"===t?be:we,"icon small")}<span>${Ie(e,`rec_mode_${t}`)}</span>
      </button>`;return B`<div class="add-form">
      <div class="add-head">
        <span class="stitle">${Ie(e,"rec_add_new")}</span>
        <div class="add-modes" role="group">${l("series")}${l("once")}</div>
        <button class="icon-btn" title=${Ie(e,"rec_add_cancel")} aria-label=${Ie(e,"rec_add_cancel")} @click=${()=>this.cancelAdd()}>
          ${De(ye,"icon")}
        </button>
      </div>
      <div class="add-fields">
        <input
          class="add-title"
          type="text"
          autocomplete="off"
          enterkeyhint="done"
          placeholder=${Ie(e,a?"rec_add_once_placeholder":"rec_add_placeholder")}
          .value=${this.newTitle}
          @input=${e=>{this.newTitle=e.target.value,this.addError="",this.added="",this.schedulePreview()}}
          @keydown=${e=>{"Enter"===e.key?this.submitAdd():"Escape"===e.key&&(e.stopPropagation(),this.cancelAdd())}}
        />
        <select
          title=${Ie(e,"rec_add_channel")}
          @change=${e=>{this.newChannel=e.target.value,this.schedulePreview()}}
        >
          <option value="" ?selected=${!this.newChannel}>${Ie(e,"e_mode_channels")}</option>
          ${this.channels().map(e=>B`<option value=${e.key} ?selected=${e.key===this.newChannel}>${e.name}</option>`)}
        </select>
      </div>
      ${a?G:B`<label class="add-dedup">
            <span class="muted">${n}</span>
            <select @change=${e=>this.newDedup=e.target.value}>
              <option value="" ?selected=${!this.newDedup}>
                ${s?.dedup?Ie(e,"rec_add_dedup_std",{x:Ie(e,`dedup_${s.dedup}`)}):Ie(e,"rec_add_dedup_default")}
              </option>
              ${Et.map(t=>B`<option value=${t} ?selected=${t===this.newDedup}>${Ie(e,`dedup_${t}`)}</option>`)}
            </select>
          </label>`}
      <div class="add-hint muted">
        ${a?Ie(e,"rec_once_help"):B`${i?Ie(e,`rec_pat_${t.kind}`,{x:t.text}):Ie(e,"rec_pat_help")}
            ${i&&s?.name&&!r?` ${Ie(e,"rec_pat_name",{x:s.name})}`:""}`}
      </div>
      ${i&&a&&s&&!this.previewLoading&&!r?B`<div class="preview ${o?"":"muted"}">
            ${o?Ie(e,"rec_once_next",{d:`${tt(e,o.s,this.now)} ${Ke(e,o.s)}`,c:o.ch&&this.channel(o.ch)?.name||""}):Ie(e,"rec_once_none")}
          </div>`:G}
      ${!i||a&&!r&&s&&!this.previewLoading?G:this.renderPreview()}
      ${this.addError?B`<div class="add-error">${this.addError}</div>`:G}
      <div class="add-actions">
        <button
          class="chip primary"
          ?disabled=${!i||r||!!this.busy}
          @click=${()=>this.submitAdd()}
        >
          ${De(a?we:be,"icon small")}<span>${Ie(e,"rec_add_create")}</span>
        </button>
        <button class="chip" @click=${()=>this.cancelAdd()}>${Ie(e,"rec_add_cancel")}</button>
      </div>
    </div>`}renderPreview(){const e=this.hass,t=this.rulePreview;return t?t.too_short?B`<div class="preview warn">${Ie(e,"rec_preview_short")}</div>`:t.total?B`<div class="preview ${this.previewLoading?"stale":""}">
      <div class="pv-head">
        ${1===t.total?Ie(e,"rec_preview_found_one"):Ie(e,"rec_preview_found",{n:t.total})}
      </div>
      ${t.titles.length>1?B`<div class="pv-titles">
            ${t.titles.map(e=>B`<span class="pv-title">${e.title} <span class="muted">${e.count}×</span></span>`)}
          </div>`:G}
      <div class="pv-list">
        ${t.items.slice(0,4).map(t=>{const i=t.ch?this.channel(t.ch):void 0;return B`<div class="pv-row">
            <span class="pv-when muted">${tt(e,t.s,this.now)} ${Ke(e,t.s)}</span>
            <span class="pv-ch ellipsis">${i?.name??""}</span>
            <span class="pv-t ellipsis">${t.t}${t.st?B` <span class="muted">· ${t.st}</span>`:G}</span>
          </div>`})}
      </div>
      ${t.total>50?B`<div class="warn">${Ie(e,"rec_preview_many")}</div>`:G}
    </div>`:B`<div class="preview muted">${Ie(e,"rec_preview_none")}</div>`:this.previewLoading?B`<div class="preview muted">${Ie(e,"rec_preview_loading")}</div>`:G}renderPlannedRow(e,t=!1){const i=this.hass,s=e.channel?this.channel(e.channel):void 0,r=!!e.programme_id;return B`<button
      class="row planned ${t?"conflict-row":""}"
      ?disabled=${!r}
      @click=${()=>{e.programme_id&&this.hass&&lt(this.hass,{id:e.programme_id,s:e.start,e:e.stop,t:e.title,st:e.subtitle??void 0},s)}}
    >
      <span class="time">${Ke(i,e.start)}</span>
      ${Ue(s??(e.channel_name?{name:e.channel_name,logo:null}:void 0))}
      <div class="rmain">
        <div class="rt ellipsis">
          ${"recording"===e.status?B`<span class="rec-dot"></span> `:G}${e.title}
          ${e.series?De(be,"flag series"):G}
        </div>
        ${t?B`<div class="rd warn ellipsis">
              ${Ie(i,"rec_conflict_row")}${e.subtitle?B` <span class="muted">· ${e.subtitle}</span>`:G}
            </div>`:e.subtitle?B`<div class="rd muted ellipsis">${e.subtitle}</div>`:G}
      </div>
      <div class="rwhen muted">${et(i,e.stop-e.start)}</div>
    </button>`}renderWaiting(e,t){const i=this.hass,s=[e.channel?this.channel(e.channel)?.name??e.channel:Ie(i,"rec_all_channels"),e.error??Ie(i,"rec_waiting_note")];return B`<div class="row rule-row">
      <span class="state">${De(we,"flag once")}</span>
      <div class="rmain">
        <div class="rt ellipsis">${e.title}</div>
        <div class="rd muted ellipsis ${e.error?"warn":""}">${s.join(" · ")}</div>
      </div>
      ${t.can_edit?B`<button
            class="icon-btn"
            title=${Ie(i,"rec_waiting_remove")}
            aria-label=${Ie(i,"rec_waiting_remove")}
            ?disabled=${!!this.busy}
            @click=${()=>this.run(`rule:${e.id}`,()=>this.store().removeRule(e.id))}
          >
            ${De(ye,"icon")}
          </button>`:G}
    </div>`}renderSeriesRule(e,t){const i=this.hass,s=t.upcoming.find(t=>t.series===e.id),r=e.channel?this.channel(e.channel)?.name??e.channel:Ie(i,"rec_all_channels"),n=t.can_edit&&!!e.rule,a=[r],o=$t(e.title);return"exact"!==o.kind&&a.unshift(Ie(i,`rec_pats_${o.kind}`,{x:o.text})),s&&a.push(Ie(i,"rec_next",{d:`${tt(i,s.start,this.now)} ${Ke(i,s.start)}`})),e.rule?e.error&&a.push(Ie(i,"rec_not_on_recorder")):a.push(Ie(i,"rec_external_rule")),B`<div class="row rule-row">
      <span class="state">${De(be,"flag series")}</span>
      <div class="rmain">
        <div class="rt ellipsis">${e.title}</div>
        <div class="rd muted ellipsis">${a.join(" · ")}</div>
      </div>
      ${n&&e.dedup?B`<select
            .value=${e.dedup}
            title=${Ie(i,"dedup")}
            ?disabled=${!!this.busy}
            @change=${t=>this.run(`dedup:${e.rule}`,()=>this.store().setDedup(e.rule,t.target.value))}
          >
            ${Et.map(t=>B`<option value=${t} ?selected=${t===e.dedup}>${Ie(i,`dedup_${t}`)}</option>`)}
          </select>`:e.dedup?B`<span class="muted small">${Ie(i,`dedup_${e.dedup}`)}</span>`:G}
      ${n?B`<button
            class="icon-btn"
            title=${Ie(i,"rec_stop_series")}
            aria-label=${Ie(i,"rec_stop_series")}
            ?disabled=${!!this.busy}
            @click=${()=>this.stopSeries(e)}
          >
            ${De(ye,"icon")}
          </button>`:G}
    </div>`}renderFailed(e){const t=this.hass;return e.failed.length?B`<div class="list">
      ${e.failed.map(e=>{const i=e.channel?this.channel(e.channel):void 0;return B`<div class="row failed">
          <span class="state">${De(Re,"icon small")}</span>
          <div class="rmain">
            <div class="rt ellipsis">${e.title}${e.subtitle?` · ${e.subtitle}`:""}</div>
            <div class="rd ellipsis">${e.status??Ie(t,"error")}</div>
          </div>
          <div class="rwhen muted">
            <div>${tt(t,e.start,this.now)} ${Ke(t,e.start)}</div>
            <div>${i?.name??e.channel_name??""}</div>
          </div>
        </div>`})}
    </div>`:B`<div class="message">${Ie(t,"rec_no_failed")}</div>`}};Mt.styles=[Be,o`
      .header {
        padding-bottom: 4px;
      }
      .icon-btn {
        border: none;
        background: none;
        color: var(--primary-text-color);
        cursor: pointer;
        padding: 6px;
        border-radius: 50%;
        display: flex;
        flex: none;
      }
      .icon-btn[aria-pressed="true"] {
        background: var(--tvp-surface-2);
      }
      .icon {
        width: 20px;
        height: 20px;
        flex: none;
      }
      .icon.small {
        width: 16px;
        height: 16px;
      }
      /* Tabs and buttons wrap together rather than scroll: a row cut off at
         the edge hides its last tabs, on phones the "Scheduled" one. */
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        padding: 2px 16px 8px;
        min-height: 34px;
      }
      .tabs {
        display: contents;
      }
      .actions {
        flex: none;
        display: flex;
        align-items: center;
        gap: 6px;
        margin-left: auto;
      }
      .tabs .chip {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .count {
        font-size: 0.75rem;
        padding: 0 6px;
        border-radius: 8px;
        background: var(--tvp-surface-2);
      }
      .chip.bad .count {
        background: color-mix(in srgb, var(--tvp-rec) 45%, transparent);
      }
      .chip.group {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .chip:disabled {
        opacity: 0.5;
        cursor: default;
      }
      .search {
        flex: 1 1 auto;
        min-width: 0;
      }
      .search input {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        padding: 5px 12px;
        border-radius: 10px;
        border: 1px solid var(--tvp-line);
        background: var(--tvp-surface);
        color: var(--primary-text-color);
      }
      .crumb {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        border: none;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        cursor: pointer;
        padding: 4px 0;
      }
      .content {
        overflow-y: auto;
        padding: 0 12px 12px;
        flex: 1 1 auto;
        min-height: 0;
      }
      .add-form {
        margin: 4px 4px 12px;
        padding: 10px 12px 12px;
        border-radius: 14px;
        background: var(--tvp-surface);
        border: 1px solid var(--tvp-line);
      }
      .add-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
      }
      .add-head .stitle {
        white-space: nowrap;
      }
      .add-modes {
        display: flex;
        gap: 6px;
        margin-left: auto;
      }
      .flag.once {
        color: var(--tvp-rec);
      }
      .rd.warn {
        color: var(--warning-color, #ffa600);
      }
      .conflict {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        margin: 4px 4px 10px;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(255, 166, 0, 0.1);
        border: 1px solid rgba(255, 166, 0, 0.45);
      }
      .conflict > .icon {
        color: var(--warning-color, #ffa600);
        flex: none;
      }
      .conflict-row .time {
        color: var(--warning-color, #ffa600);
      }
      .chip.warn {
        color: var(--warning-color, #ffa600);
      }
      .add-fields {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .add-fields input,
      .add-fields select,
      .add-dedup select {
        font: inherit;
        color: var(--primary-text-color);
        background: var(--card-background-color, var(--ha-card-background, #1c1c1c));
        border: 1px solid var(--tvp-line);
        border-radius: 10px;
        padding: 7px 10px;
        min-width: 0;
      }
      .add-fields input {
        flex: 2 1 220px;
      }
      .add-fields select {
        flex: 1 1 160px;
        font-size: 0.9rem;
      }
      .add-dedup {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 10px;
        margin-top: 8px;
        font-size: 0.85rem;
      }
      .add-dedup select {
        font-size: 0.85rem;
        padding: 4px 8px;
      }
      .add-hint {
        margin: 8px 2px 0;
        font-size: 0.85rem;
      }
      .preview {
        margin: 8px 2px 0;
        font-size: 0.85rem;
      }
      .preview.stale {
        opacity: 0.6;
      }
      .pv-head {
        font-weight: 600;
        margin-bottom: 4px;
      }
      .pv-titles {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 12px;
        margin-bottom: 4px;
      }
      .pv-list {
        display: grid;
        grid-template-columns: max-content minmax(0, max-content) minmax(0, 1fr);
        gap: 2px 12px;
      }
      .pv-row {
        display: contents;
      }
      .warn {
        color: var(--warning-color, #ffa726);
      }
      .add-error {
        margin-top: 8px;
        font-size: 0.85rem;
        color: var(--error-color, #db4437);
      }
      .add-actions {
        display: flex;
        gap: 8px;
        margin-top: 10px;
      }
      .add-actions .chip,
      .add-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .add-chip {
        margin-left: auto;
        align-self: center;
      }
      .chip.primary {
        background: var(--tvp-accent);
        color: var(--text-primary-color, #fff);
      }
      .chip.primary:hover {
        background: color-mix(in srgb, var(--tvp-accent) 85%, #000);
      }
      .ok-note {
        margin: 4px 4px 8px;
        font-size: 0.9rem;
        color: var(--success-color, #4caf50);
      }
      .note {
        margin: 0 4px 8px;
        font-size: 0.85rem;
        color: var(--warning-color, #ffa726);
      }
      .running {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0 12px 10px;
        padding: 10px 12px;
        border-radius: 14px;
        background: color-mix(in srgb, var(--tvp-rec) 14%, transparent);
        border: 1px solid color-mix(in srgb, var(--tvp-rec) 40%, transparent);
      }
      .running .rmain {
        flex: 1;
        min-width: 0;
      }
      .progress.rec {
        margin-top: 6px;
      }
      .progress.rec > div {
        background: var(--tvp-rec);
      }
      .strong {
        font-weight: 600;
      }
      .small {
        font-size: 0.8rem;
      }
      .section {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin: 10px 4px 8px;
      }
      .stitle {
        font-weight: 600;
        font-size: 1.02rem;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
        gap: 14px 12px;
      }
      .tile {
        display: block;
        min-width: 0;
        text-align: left;
        border: none;
        background: none;
        padding: 0;
        color: var(--primary-text-color);
        font: inherit;
        cursor: pointer;
      }
      .thumb {
        position: relative;
        aspect-ratio: 16 / 9;
        border-radius: 12px;
        background-size: cover;
        background-position: center;
        margin-bottom: 6px;
      }
      .tile.folder .thumb {
        box-shadow:
          0 -4px 0 -1px color-mix(in srgb, var(--primary-text-color) 14%, transparent),
          0 -8px 0 -3px color-mix(in srgb, var(--primary-text-color) 7%, transparent);
        margin-top: 8px;
      }
      .tile:hover .thumb {
        filter: brightness(1.12);
      }
      .tag {
        position: absolute;
        font-size: 0.72rem;
        font-weight: 600;
        padding: 2px 7px;
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.55);
        color: #fff;
        max-width: calc(100% - 16px);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tag.ch {
        top: 6px;
        left: 6px;
        max-width: 55%;
      }
      .tag.count {
        top: 6px;
        right: 6px;
      }
      .tag.new {
        bottom: 6px;
        right: 6px;
        background: var(--tvp-accent);
      }
      .tt {
        font-weight: 600;
      }
      .tm {
        font-size: 0.82rem;
      }
      .list {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        box-sizing: border-box;
        padding: 7px 6px;
        border: none;
        border-radius: 10px;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      button.row:hover:not(:disabled) {
        background: var(--tvp-surface);
      }
      .row:disabled {
        cursor: default;
      }
      .row.rule-row,
      .row.failed {
        cursor: default;
      }
      .row.seen .rmain,
      .row.seen .rthumb {
        opacity: 0.6;
      }
      .state {
        width: 18px;
        flex: none;
        display: flex;
        justify-content: center;
        color: var(--tvp-muted);
      }
      .row.failed .state,
      .row.failed .rd {
        color: var(--error-color, #f44336);
      }
      .new-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--tvp-accent);
      }
      .rthumb {
        flex: none;
        width: 96px;
        aspect-ratio: 16 / 9;
        border-radius: 8px;
        background-size: cover;
        background-position: center;
      }
      .rmain {
        flex: 1;
        min-width: 0;
      }
      .rt {
        font-weight: 600;
      }
      .ep {
        color: var(--tvp-muted);
        font-weight: 500;
        margin-right: 8px;
        font-variant-numeric: tabular-nums;
      }
      .rd {
        font-size: 0.85rem;
      }
      .rwhen {
        flex: none;
        text-align: right;
        font-size: 0.82rem;
        font-variant-numeric: tabular-nums;
      }
      .time {
        flex: none;
        width: 44px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .rt .rec-dot {
        margin-right: 4px;
      }
      .row select {
        font: inherit;
        font-size: 0.8rem;
        max-width: 40%;
        color: var(--primary-text-color);
        background: var(--tvp-surface);
        border: 1px solid var(--tvp-line);
        border-radius: 8px;
        padding: 4px 6px;
      }
      .fhead {
        display: flex;
        gap: 16px;
        margin: 4px 4px 12px;
      }
      .fthumb {
        flex: none;
        width: min(220px, 36%);
        aspect-ratio: 16 / 9;
        border-radius: 12px;
        background-size: cover;
        background-position: center;
      }
      .finfo {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ftitle {
        font-size: 1.3rem;
        font-weight: 700;
        line-height: 1.25;
      }
      .rule {
        align-self: flex-start;
        font-size: 0.82rem;
        padding: 3px 10px;
        border-radius: 12px;
        color: var(--tvp-series);
        border: 1px solid color-mix(in srgb, var(--tvp-series) 50%, transparent);
        background: color-mix(in srgb, var(--tvp-series) 12%, transparent);
      }
      .factions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 4px;
      }
      .next {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 4px 10px;
        padding: 8px 12px;
        border-radius: 12px;
        background: var(--tvp-surface);
        font-size: 0.9rem;
      }
      .next .more {
        margin-left: auto;
        flex: none;
      }
      @media (max-width: 500px) {
        .rthumb {
          display: none;
        }
        .fhead {
          flex-direction: column;
        }
        .fthumb {
          width: 100%;
        }
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        /* Leave the room to the tabs; the icon and its tooltip say enough. */
        .chip.group span {
          display: none;
        }
        .add-modes .chip svg,
        .add-chip span {
          display: none;
        }
      }
    `],e([ve()],Mt.prototype,"rec",void 0),e([ve()],Mt.prototype,"recError",void 0),e([ve()],Mt.prototype,"tab",void 0),e([ve()],Mt.prototype,"folder",void 0),e([ve()],Mt.prototype,"searching",void 0),e([ve()],Mt.prototype,"query",void 0),e([ve()],Mt.prototype,"groupMode",void 0),e([ve()],Mt.prototype,"busy",void 0),e([ve()],Mt.prototype,"adding",void 0),e([ve()],Mt.prototype,"addMode",void 0),e([ve()],Mt.prototype,"newTitle",void 0),e([ve()],Mt.prototype,"newChannel",void 0),e([ve()],Mt.prototype,"newDedup",void 0),e([ve()],Mt.prototype,"rulePreview",void 0),e([ve()],Mt.prototype,"previewLoading",void 0),e([ve()],Mt.prototype,"addError",void 0),e([ve()],Mt.prototype,"added",void 0),e([fe(".search input")],Mt.prototype,"searchInput",void 0),e([fe(".add-title")],Mt.prototype,"addInput",void 0),Mt=e([pe("tv-planner-recordings-card")],Mt),window.customCards=window.customCards||[],window.customCards.push({type:"tv-planner-now-card",name:"TV Planner: On now",description:"What is on now on your channels, or only your favorites and live Twitch streamers.",preview:!1},{type:"tv-planner-next-card",name:"TV Planner: Up next",description:"What comes next, at 20:15 or at any other time.",preview:!1},{type:"tv-planner-epg-card",name:"TV Planner: Guide",description:"Programme guide grid with a line for the current time.",preview:!1},{type:"tv-planner-recordings-card",name:"TV Planner: Recordings",description:"Finished recordings in series folders, scheduled recordings and series rules; plays on DLNA players.",preview:!1}),console.info(`%c TV PLANNER %c cards ${ct} loaded`,"background:#03a9f4;color:#fff;border-radius:3px;padding:1px 4px","");let zt=class extends ce{constructor(){super(...arguments),this.config={},this.allChannels=[],this.ready=!1,this.label=e=>Ie(this.hass,{title:"e_title",mode:"e_mode",max_items:"e_max_items",show_progress:"e_show_progress",show_next:"e_show_next",hours_ahead:"e_hours_ahead",media_player:"e_media_player",tap_action:"e_tap_action",twitch_show:"e_twitch",twitch_entities:"e_twitch_entities",twitch_todo:"e_twitch_todo",twitch_sort:"e_twitch_sort",twitch_max:"e_twitch_max",times:"e_times",hour_width:"e_hour_width",row_height:"e_row_height",height:"e_height",show_preview:"e_show_preview",days:"e_days",players:"e_players",group_by:"e_group_by",show_scheduled:"e_show_scheduled",show_failed:"e_show_failed"}[e.name]??e.name)}setConfig(e){this.config=e}connectedCallback(){super.connectedCallback(),(customElements.get("ha-form")&&customElements.get("ha-entity-picker")?Promise.resolve():(Lt??=(async()=>{const e=await(window.loadCardHelpers?.());if(!e)return;const t=await e.createCardElement({type:"entities",entities:[]});await(t?.constructor?.getConfigElement?.())})(),Lt)).then(()=>this.ready=!0)}updated(){this.hass&&!this.allChannels.length&&rt.get(this.hass).info().then(e=>this.allChannels=e.channels).catch(()=>{})}get kind(){const e=String(this.config.type??"");return e.includes("recordings")?"recordings":e.includes("next")?"next":e.includes("epg")?"epg":"now"}schema(){const e=this.hass,t=e=>({select:{mode:"dropdown",options:e.map(([e,t])=>({value:e,label:t}))}}),i=[{name:"title",selector:{text:{}}},{name:"media_player",selector:{entity:{domain:"media_player"}}},{name:"tap_action",selector:t([["details",Ie(e,"e_tap_details")],["switch",Ie(e,"e_tap_switch")],["none",Ie(e,"e_tap_none")]])}];if("now"===this.kind){const s="for_you"===this.config.mode,r=[{name:"mode",selector:t([["channels",Ie(e,"e_mode_channels")],["for_you",Ie(e,"e_mode_for_you")]])},...i,{name:"max_items",selector:{number:{min:1,max:50,mode:"box"}}},{name:"show_progress",selector:{boolean:{}}},{name:"show_next",selector:{boolean:{}}}];return s&&(r.push({name:"hours_ahead",selector:{number:{min:1,max:48,mode:"box"}}},{name:"twitch_show",selector:{boolean:{}}}),this.config.twitch?.show&&r.push({name:"twitch_entities",selector:{entity:{multiple:!0,filter:{integration:"twitch",domain:"sensor"}}}},{name:"twitch_todo",selector:{entity:{domain:"todo"}}},{name:"twitch_sort",selector:t([["list",Ie(e,"e_sort_list")],["viewers",Ie(e,"e_sort_viewers")],["started",Ie(e,"e_sort_started")],["name",Ie(e,"e_sort_name")]])},{name:"twitch_max",selector:{number:{min:0,max:50,mode:"box"}}})),r}return"recordings"===this.kind?[{name:"title",selector:{text:{}}},{name:"players",selector:{entity:{multiple:!0,filter:{domain:"media_player"}}}},{name:"group_by",selector:t([["rule",Ie(e,"e_group_rule")],["title",Ie(e,"e_group_title")]])},{name:"show_scheduled",selector:{boolean:{}}},{name:"show_failed",selector:{boolean:{}}},{name:"height",selector:{number:{min:0,max:2e3,step:10,mode:"box"}}}]:"next"===this.kind?[...i,{name:"times",selector:{text:{}}},{name:"max_items",selector:{number:{min:1,max:50,mode:"box"}}}]:[...i,{name:"show_preview",selector:{boolean:{}}},{name:"days",selector:{number:{min:1,max:14,mode:"box"}}},{name:"hour_width",selector:{number:{min:120,max:600,step:10,mode:"box"}}},{name:"row_height",selector:{number:{min:40,max:100,mode:"box"}}},{name:"height",selector:{number:{min:0,max:2e3,step:10,mode:"box"}}}]}formData(){const e=this.config;return{...e,mode:e.mode??"channels",tap_action:e.tap_action??"details",show_progress:e.show_progress??!0,show_next:e.show_next??!0,show_preview:e.show_preview??!0,show_scheduled:e.show_scheduled??!0,show_failed:e.show_failed??!0,group_by:e.group_by??"rule",players:e.players??[],times:(e.times??["next","20:15","22:00"]).join(", "),twitch_show:e.twitch?.show??!1,twitch_entities:e.twitch?.entities??[],twitch_todo:e.twitch?.todo??"",twitch_sort:e.twitch?.sort??"list",twitch_max:e.twitch?.max??0}}changed(e){const t=e.detail.value,i={type:this.config.type};this.config.channels?.length&&(i.channels=this.config.channels);for(const[e,s]of Object.entries(t))e.startsWith("twitch_")||"type"===e||"channels"===e||"twitch"===e||""!==s&&null!=s&&(Array.isArray(s)&&!s.length||("times"!==e?i[e]=s:i.times=String(s).split(/[,\s]+/).map(e=>e.trim()).filter(Boolean)));if("now"===this.kind&&"for_you"===t.mode){const e={show:!!t.twitch_show};t.twitch_entities?.length&&(e.entities=t.twitch_entities),t.twitch_todo&&(e.todo=t.twitch_todo),t.twitch_sort&&"list"!==t.twitch_sort&&(e.sort=t.twitch_sort),t.twitch_max&&(e.max=Number(t.twitch_max)),i.twitch=e}this.fire(i)}fire(e){this.config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}setChannels(e){const t={...this.config};e.length?t.channels=e:delete t.channels,this.fire(t)}move(e,t){const i=[...this.config.channels??[]],s=e+t;s<0||s>=i.length||([i[e],i[s]]=[i[s],i[e]],this.setChannels(i))}render(){if(!this.hass)return G;const e=this.config.channels??[],t=new Map(this.allChannels.map(e=>[e.key,e])),i=this.allChannels.filter(t=>!e.includes(t.key));return B`
      ${this.ready?B`<ha-form
            .hass=${this.hass}
            .data=${this.formData()}
            .schema=${this.schema()}
            .computeLabel=${this.label}
            @value-changed=${this.changed}
          ></ha-form>`:G}
      ${"recordings"===this.kind?G:this.renderChannels(e,t,i)}
    `}renderChannels(e,t,i){return this.hass?B`
      <div class="channels">
        <div class="label">${Ie(this.hass,"e_channels")}</div>
        ${e.map((i,s)=>B`<div class="sel">
            <span class="name">${t.get(i)?.name??i}</span>
            <button @click=${()=>this.move(s,-1)} ?disabled=${0===s}>${De(Se,"i")}</button>
            <button @click=${()=>this.move(s,1)} ?disabled=${s===e.length-1}>
              ${De(Ce,"i")}
            </button>
            <button @click=${()=>this.setChannels(e.filter(e=>e!==i))}>${De(ye,"i")}</button>
          </div>`)}
        <div class="pool">
          ${i.map(t=>B`<button class="add" @click=${()=>this.setChannels([...e,t.key])}>+ ${t.name}</button>`)}
        </div>
        ${e.length?B`<button class="link" @click=${()=>this.setChannels([])}>${Ie(this.hass,"e_all")}</button>`:G}
      </div>
    `:G}};zt.styles=o`
    .channels {
      margin-top: 16px;
    }
    .label {
      font-weight: 500;
      margin-bottom: 6px;
    }
    .sel {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 2px 0;
    }
    .sel .name {
      flex: 1;
    }
    .sel button {
      border: none;
      background: none;
      color: var(--primary-text-color);
      cursor: pointer;
      padding: 4px;
    }
    .sel button:disabled {
      opacity: 0.3;
    }
    .i {
      width: 18px;
      height: 18px;
    }
    .pool {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .add {
      font: inherit;
      font-size: 0.85rem;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--primary-text-color);
      border-radius: 14px;
      padding: 3px 10px;
      cursor: pointer;
    }
    .link {
      margin-top: 8px;
      border: none;
      background: none;
      color: var(--primary-color);
      cursor: pointer;
      padding: 0;
      font: inherit;
    }
  `,e([ge({attribute:!1})],zt.prototype,"hass",void 0),e([ve()],zt.prototype,"config",void 0),e([ve()],zt.prototype,"allChannels",void 0),e([ve()],zt.prototype,"ready",void 0),zt=e([pe("tv-planner-card-editor")],zt);var Nt=Object.freeze({__proto__:null,get TvPlannerCardEditor(){return zt}});
