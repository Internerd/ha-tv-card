function e(e,t,s,i){var r,n=arguments.length,o=n<3?t:null===i?i=Object.getOwnPropertyDescriptor(t,s):i;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)o=Reflect.decorate(e,t,s,i);else for(var a=e.length-1;a>=0;a--)(r=e[a])&&(o=(n<3?r(o):n>3?r(t,s,o):r(t,s))||o);return n>3&&o&&Object.defineProperty(t,s,o),o}"function"==typeof SuppressedError&&SuppressedError;const t=globalThis,s=t.ShadowRoot&&(void 0===t.ShadyCSS||t.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,i=Symbol(),r=new WeakMap;let n=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==i)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(s&&void 0===e){const s=void 0!==t&&1===t.length;s&&(e=r.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&r.set(t,e))}return e}toString(){return this.cssText}};const o=e=>new n("string"==typeof e?e:e+"",void 0,i),a=(e,...t)=>{const s=1===e.length?e[0]:t.reduce((t,s,i)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[i+1],e[0]);return new n(s,e,i)},l=s?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const s of e.cssRules)t+=s.cssText;return o(t)})(e):e,{is:c,defineProperty:d,getOwnPropertyDescriptor:h,getOwnPropertyNames:p,getOwnPropertySymbols:u,getPrototypeOf:m}=Object,g=globalThis,v=g.trustedTypes,f=v?v.emptyScript:"",_=g.reactiveElementPolyfillSupport,w=(e,t)=>e,b={toAttribute(e,t){switch(t){case Boolean:e=e?f:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let s=e;switch(t){case Boolean:s=null!==e;break;case Number:s=null===e?null:Number(e);break;case Object:case Array:try{s=JSON.parse(e)}catch(e){s=null}}return s}},$=(e,t)=>!c(e,t),x={attribute:!0,type:String,converter:b,reflect:!1,useDefault:!1,hasChanged:$};Symbol.metadata??=Symbol("metadata"),g.litPropertyMetadata??=new WeakMap;let y=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=x){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const s=Symbol(),i=this.getPropertyDescriptor(e,s,t);void 0!==i&&d(this.prototype,e,i)}}static getPropertyDescriptor(e,t,s){const{get:i,set:r}=h(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:i,set(t){const n=i?.call(this);r?.call(this,t),this.requestUpdate(e,n,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??x}static _$Ei(){if(this.hasOwnProperty(w("elementProperties")))return;const e=m(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(w("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(w("properties"))){const e=this.properties,t=[...p(e),...u(e)];for(const s of t)this.createProperty(s,e[s])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const s=this._$Eu(e,t);void 0!==s&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const s=new Set(e.flat(1/0).reverse());for(const e of s)t.unshift(l(e))}else void 0!==e&&t.push(l(e));return t}static _$Eu(e,t){const s=t.attribute;return!1===s?void 0:"string"==typeof s?s:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,i)=>{if(s)e.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const s of i){const i=document.createElement("style"),r=t.litNonce;void 0!==r&&i.setAttribute("nonce",r),i.textContent=s.cssText,e.appendChild(i)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){const s=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,s);if(void 0!==i&&!0===s.reflect){const r=(void 0!==s.converter?.toAttribute?s.converter:b).toAttribute(t,s.type);this._$Em=e,null==r?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(e,t){const s=this.constructor,i=s._$Eh.get(e);if(void 0!==i&&this._$Em!==i){const e=s.getPropertyOptions(i),r="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:b;this._$Em=i;const n=r.fromAttribute(t,e.type);this[i]=n??this._$Ej?.get(i)??n,this._$Em=null}}requestUpdate(e,t,s,i=!1,r){if(void 0!==e){const n=this.constructor;if(!1===i&&(r=this[e]),s??=n.getPropertyOptions(e),!((s.hasChanged??$)(r,t)||s.useDefault&&s.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,s))))return;this.C(e,t,s)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:i,wrapped:r},n){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),!0!==r||void 0!==n)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),!0===i&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,s]of e){const{wrapped:e}=s,i=this[t];!0!==e||this._$AL.has(t)||void 0===i||this.C(t,void 0,s,i)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};y.elementStyles=[],y.shadowRootOptions={mode:"open"},y[w("elementProperties")]=new Map,y[w("finalized")]=new Map,_?.({ReactiveElement:y}),(g.reactiveElementVersions??=[]).push("2.1.2");const k=globalThis,A=e=>e,S=k.trustedTypes,C=S?S.createPolicy("lit-html",{createHTML:e=>e}):void 0,E="$lit$",L=`lit$${Math.random().toFixed(9).slice(2)}$`,M="?"+L,P=`<${M}>`,T=document,z=()=>T.createComment(""),H=e=>null===e||"object"!=typeof e&&"function"!=typeof e,R=Array.isArray,N="[ \t\n\f\r]",O=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,D=/-->/g,V=/>/g,U=RegExp(`>|${N}(?:([^\\s"'>=/]+)(${N}*=${N}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),j=/'/g,W=/"/g,F=/^(?:script|style|textarea|title)$/i,B=e=>(t,...s)=>({_$litType$:e,strings:t,values:s}),I=B(1),Z=B(2),q=Symbol.for("lit-noChange"),G=Symbol.for("lit-nothing"),K=new WeakMap,J=T.createTreeWalker(T,129);function X(e,t){if(!R(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==C?C.createHTML(t):t}const Y=(e,t)=>{const s=e.length-1,i=[];let r,n=2===t?"<svg>":3===t?"<math>":"",o=O;for(let t=0;t<s;t++){const s=e[t];let a,l,c=-1,d=0;for(;d<s.length&&(o.lastIndex=d,l=o.exec(s),null!==l);)d=o.lastIndex,o===O?"!--"===l[1]?o=D:void 0!==l[1]?o=V:void 0!==l[2]?(F.test(l[2])&&(r=RegExp("</"+l[2],"g")),o=U):void 0!==l[3]&&(o=U):o===U?">"===l[0]?(o=r??O,c=-1):void 0===l[1]?c=-2:(c=o.lastIndex-l[2].length,a=l[1],o=void 0===l[3]?U:'"'===l[3]?W:j):o===W||o===j?o=U:o===D||o===V?o=O:(o=U,r=void 0);const h=o===U&&e[t+1].startsWith("/>")?" ":"";n+=o===O?s+P:c>=0?(i.push(a),s.slice(0,c)+E+s.slice(c)+L+h):s+L+(-2===c?t:h)}return[X(e,n+(e[s]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),i]};class Q{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let r=0,n=0;const o=e.length-1,a=this.parts,[l,c]=Y(e,t);if(this.el=Q.createElement(l,s),J.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(i=J.nextNode())&&a.length<o;){if(1===i.nodeType){if(i.hasAttributes())for(const e of i.getAttributeNames())if(e.endsWith(E)){const t=c[n++],s=i.getAttribute(e).split(L),o=/([.?@])?(.*)/.exec(t);a.push({type:1,index:r,name:o[2],strings:s,ctor:"."===o[1]?re:"?"===o[1]?ne:"@"===o[1]?oe:ie}),i.removeAttribute(e)}else e.startsWith(L)&&(a.push({type:6,index:r}),i.removeAttribute(e));if(F.test(i.tagName)){const e=i.textContent.split(L),t=e.length-1;if(t>0){i.textContent=S?S.emptyScript:"";for(let s=0;s<t;s++)i.append(e[s],z()),J.nextNode(),a.push({type:2,index:++r});i.append(e[t],z())}}}else if(8===i.nodeType)if(i.data===M)a.push({type:2,index:r});else{let e=-1;for(;-1!==(e=i.data.indexOf(L,e+1));)a.push({type:7,index:r}),e+=L.length-1}r++}}static createElement(e,t){const s=T.createElement("template");return s.innerHTML=e,s}}function ee(e,t,s=e,i){if(t===q)return t;let r=void 0!==i?s._$Co?.[i]:s._$Cl;const n=H(t)?void 0:t._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),void 0===n?r=void 0:(r=new n(e),r._$AT(e,s,i)),void 0!==i?(s._$Co??=[])[i]=r:s._$Cl=r),void 0!==r&&(t=ee(e,r._$AS(e,t.values),r,i)),t}class te{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??T).importNode(t,!0);J.currentNode=i;let r=J.nextNode(),n=0,o=0,a=s[0];for(;void 0!==a;){if(n===a.index){let t;2===a.type?t=new se(r,r.nextSibling,this,e):1===a.type?t=new a.ctor(r,a.name,a.strings,this,e):6===a.type&&(t=new ae(r,this,e)),this._$AV.push(t),a=s[++o]}n!==a?.index&&(r=J.nextNode(),n++)}return J.currentNode=T,i}p(e){let t=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}}class se{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=G,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=ee(this,e,t),H(e)?e===G||null==e||""===e?(this._$AH!==G&&this._$AR(),this._$AH=G):e!==this._$AH&&e!==q&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>R(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==G&&H(this._$AH)?this._$AA.nextSibling.data=e:this.T(T.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:s}=e,i="number"==typeof s?this._$AC(e):(void 0===s.el&&(s.el=Q.createElement(X(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{const e=new te(i,this),s=e.u(this.options);e.p(t),this.T(s),this._$AH=e}}_$AC(e){let t=K.get(e.strings);return void 0===t&&K.set(e.strings,t=new Q(e)),t}k(e){R(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let s,i=0;for(const r of e)i===t.length?t.push(s=new se(this.O(z()),this.O(z()),this,this.options)):s=t[i],s._$AI(r),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=A(e).nextSibling;A(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class ie{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,r){this.type=1,this._$AH=G,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=r,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=G}_$AI(e,t=this,s,i){const r=this.strings;let n=!1;if(void 0===r)e=ee(this,e,t,0),n=!H(e)||e!==this._$AH&&e!==q,n&&(this._$AH=e);else{const i=e;let o,a;for(e=r[0],o=0;o<r.length-1;o++)a=ee(this,i[s+o],t,o),a===q&&(a=this._$AH[o]),n||=!H(a)||a!==this._$AH[o],a===G?e=G:e!==G&&(e+=(a??"")+r[o+1]),this._$AH[o]=a}n&&!i&&this.j(e)}j(e){e===G?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class re extends ie{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===G?void 0:e}}class ne extends ie{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==G)}}class oe extends ie{constructor(e,t,s,i,r){super(e,t,s,i,r),this.type=5}_$AI(e,t=this){if((e=ee(this,e,t,0)??G)===q)return;const s=this._$AH,i=e===G&&s!==G||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,r=e!==G&&(s===G||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class ae{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){ee(this,e)}}const le=k.litHtmlPolyfillSupport;le?.(Q,se),(k.litHtmlVersions??=[]).push("3.3.3");const ce=globalThis;class de extends y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,s)=>{const i=s?.renderBefore??t;let r=i._$litPart$;if(void 0===r){const e=s?.renderBefore??null;i._$litPart$=r=new se(t.insertBefore(z(),e),e,void 0,s??{})}return r._$AI(e),r})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return q}}de._$litElement$=!0,de.finalized=!0,ce.litElementHydrateSupport?.({LitElement:de});const he=ce.litElementPolyfillSupport;he?.({LitElement:de}),(ce.litElementVersions??=[]).push("4.2.2");const pe=e=>(t,s)=>{void 0!==s?s.addInitializer(()=>{customElements.define(e,t)}):customElements.define(e,t)},ue={attribute:!0,type:String,converter:b,reflect:!1,hasChanged:$},me=(e=ue,t,s)=>{const{kind:i,metadata:r}=s;let n=globalThis.litPropertyMetadata.get(r);if(void 0===n&&globalThis.litPropertyMetadata.set(r,n=new Map),"setter"===i&&((e=Object.create(e)).wrapped=!0),n.set(s.name,e),"accessor"===i){const{name:i}=s;return{set(s){const r=t.get.call(this);t.set.call(this,s),this.requestUpdate(i,r,e,!0,s)},init(t){return void 0!==t&&this.C(i,void 0,e,t),t}}}if("setter"===i){const{name:i}=s;return function(s){const r=this[i];t.call(this,s),this.requestUpdate(i,r,e,!0,s)}}throw Error("Unsupported decorator location: "+i)};function ge(e){return(t,s)=>"object"==typeof s?me(e,t,s):((e,t,s)=>{const i=t.hasOwnProperty(s);return t.constructor.createProperty(s,e),i?Object.getOwnPropertyDescriptor(t,s):void 0})(e,t,s)}function ve(e){return ge({...e,state:!0,attribute:!1})}function fe(e,t){return(t,s,i)=>((e,t,s)=>(s.configurable=!0,s.enumerable=!0,Reflect.decorate&&"object"!=typeof t&&Object.defineProperty(e,t,s),s))(t,s,{get(){return(t=>t.renderRoot?.querySelector(e)??null)(this)}})}const _e="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z",we="M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7Z",be="M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",$e="M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21",xe="M21,17H3V5H21M21,3H3A2,2 0 0,0 1,5V17A2,2 0 0,0 3,19H8V21H16V19H21A2,2 0 0,0 23,17V5A2,2 0 0,0 21,3Z",ye="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",ke="M11.64 5.93H13.07V10.21H11.64M15.57 5.93H17V10.21H15.57M7 2L3.43 5.57V18.43H7.71V22L11.29 18.43H14.14L20.57 12V2M19.14 11.29L16.29 14.14H13.43L10.93 16.64V14.14H7.71V3.43H19.14Z",Ae="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",Se="M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z",Ce="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",Ee="M8,5.14V19.14L19,12.14L8,5.14Z",Le="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",Me="M12,8A4,4 0 0,0 8,12A4,4 0 0,0 12,16A4,4 0 0,0 16,12A4,4 0 0,0 12,8Z",Pe="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z",Te="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",ze="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",He="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z",Re="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",Ne="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";function Oe(e,t="flag"){return I`<svg class=${t} viewBox="0 0 24 24" aria-hidden="true">
    ${Z`<path fill="currentColor" d=${e}></path>`}
  </svg>`}function De(e){return e.length<=8?e:e.replace(/\s+(HD|SD|UHD)$/i,"").slice(0,10)}function Ve(e){return e?e.logo?I`<div class="badge" title=${e.name}>
      <img
        src=${e.logo}
        alt=${e.name}
        loading="lazy"
        referrerpolicy="no-referrer"
        @error=${t=>{const s=t.target.parentElement;s&&(s.textContent=De(e.name))}}
      />
    </div>`:I`<div class="badge" title=${e.name}>${De(e.name)}</div>`:I`<div class="badge"></div>`}function Ue(e){if(!e)return G;const t=[];return"recording"===e.rec?t.push(I`<span class="rec-dot" title="REC"></span>`):("scheduled"===e.rec||e.once)&&t.push(I`<span class="rec-dot scheduled"></span>`),e.series&&!e.rec&&t.push(Oe(be,"flag series")),e.fav&&t.push(Oe(_e,"flag fav")),e.rem&&t.push(Oe($e,"flag rem")),t.length?I`<span class="flags">${t}</span>`:G}const je={now_title:"Läuft gerade",for_you_title:"Läuft gerade für dich",next_title:"Als Nächstes",epg_title:"TV-Programm",after:"Danach",then:"Danach",left:"noch {d}",starts_in:"in {d}",since:"seit {t}",live_since:"live seit {t} · {d}",viewers:"{n} Zuschauer",min:"{n} Min.",hours:"{h} Std.",hours_min:"{h} Std. {m} Min.",today:"Heute",tomorrow:"Morgen",yesterday:"Gestern",now:"Jetzt",favorite:"Favorit",series:"Serie aufnehmen",record:"Aufnehmen",remind:"Erinnern",recording:"Aufnahme läuft",scheduled:"Aufnahme geplant",cancel_timer:"Aufnahme löschen",dedup:"Wiederholungen erkennen",dedup_subtitle:"am Episodentitel",dedup_description:"an der Beschreibung",dedup_episode:"an Staffel und Folge",dedup_off:"aus – jede Ausstrahlung aufnehmen",switch_on_tv:"Am TV einschalten",close:"Schließen",nothing_now:"Gerade läuft keine deiner Favoriten.",upcoming_favorites:"Später für dich",running_favorites:"Jetzt für dich",twitch_live:"Live auf Twitch",no_data:"Keine Programmdaten",not_loaded:"TV Planner ist nicht eingerichtet.",read_only:"Nur Administratoren können das ändern.",error:"Fehler",loading:"Lade …",search:"Suchen",no_results:"Nichts gefunden",episode:"Folge",rec_title:"Aufnahmen",rec_all:"Alle",rec_series:"Serien",rec_movies:"Filme",rec_shows:"Sendungen",rec_new:"Neu",rec_planned:"Geplant",rec_failed:"Fehler",rec_folders:"{n} Ordner · {m} Folgen",rec_count_movies:"{n} Filme",rec_count_shows:"{n} Sendungen",rec_episodes:"{n} Folgen",rec_one_episode:"1 Folge",rec_n_new:"{n} neu",rec_new_badge:"neu",rec_last:"zuletzt {d}",rec_recording_now:"Nimmt gerade auf: {t}",rec_stop:"Stoppen",rec_stop_confirm:"Aufnahme jetzt beenden? Das bisher Aufgenommene bleibt erhalten.",rec_group_rule:"Ordner: Serienregel",rec_group_title:"Ordner: Titel",rec_back:"Aufnahmen",rec_mark_all:"Alle als gesehen",rec_mark_seen:"Als gesehen",rec_mark_new:"Als neu",rec_seen:"gesehen",rec_play_on:"Abspielen auf {p}",rec_playing:"Läuft auf {p}",rec_no_players:"Kein DLNA-Abspielgerät gefunden",rec_next:"Nächste Aufnahme: {d}",rec_more_planned:"+ {n} weitere geplant",rec_series_active:"Serienaufnahme aktiv",rec_series_rules:"Serienaufnahmen",rec_all_channels:"alle Sender",rec_not_on_recorder:"nicht in Tvheadend angelegt",rec_external_rule:"in Tvheadend angelegt",rec_stop_series:"Serienaufnahme beenden",rec_stop_series_confirm:"Serienaufnahme „{t}“ beenden? Aufgenommene Folgen bleiben erhalten.",rec_nothing_planned:"Keine Aufnahmen geplant.",rec_empty:"Noch keine Aufnahmen auf dem Medienserver.",rec_no_new:"Keine neuen Aufnahmen.",rec_no_failed:"Keine fehlgeschlagenen Aufnahmen in den letzten 14 Tagen.",rec_not_configured:"Kein Medienserver eingestellt. Einstellungen → Geräte & Dienste → TV Planner → Konfigurieren → Aufnahmen.",rec_server_error:"Medienserver nicht erreichbar: {e}",rec_log_error:"Tvheadend nicht erreichbar, Angaben fehlen: {e}",rec_refresh:"Neu laden",e_title:"Titel",e_mode:"Anzeige",e_mode_channels:"Alle Sender",e_mode_for_you:"Für dich (Favoriten + Twitch)",e_channels:"Sender (leer = alle, Reihenfolge per Pfeilen)",e_max_items:"Max. Einträge",e_show_progress:"Fortschritt anzeigen",e_show_next:"Nächste Sendung anzeigen",e_hours_ahead:"Favoriten der nächsten Stunden",e_media_player:"Fernseher (zum Umschalten)",e_tap_action:"Antippen",e_tap_details:"Details öffnen",e_tap_switch:"Am TV einschalten",e_tap_none:"Nichts",e_twitch:"Twitch-Streamer einbeziehen",e_twitch_entities:"Twitch-Sensoren (Reihenfolge = Liste)",e_twitch_todo:"… oder Reihenfolge aus Aufgabenliste",e_twitch_sort:"Sortierung",e_sort_list:"Wie in der Liste",e_sort_viewers:"Zuschauer",e_sort_started:"Live seit",e_sort_name:"Name",e_twitch_max:"Nur die ersten X Streamer",e_times:"Zeitpunkte (next, HH:MM)",e_hour_width:"Breite pro Stunde (px)",e_row_height:"Zeilenhöhe (px)",e_height:"Höhe (px, 0 = automatisch)",e_show_preview:"Vorschau oben anzeigen",e_days:"Tage",e_all:"Alle",e_none:"Keine",e_show_scheduled:"Reiter „Geplant“ anzeigen",e_show_failed:"Reiter „Fehler“ anzeigen",e_group_by:"Ordner bilden nach",e_group_rule:"Serienregel",e_group_title:"Titel",e_players:"Abspielgeräte (leer = alle DLNA-Geräte)"},We={now_title:"On now",for_you_title:"On now for you",next_title:"Up next",epg_title:"TV guide",after:"Next",then:"Then",left:"{d} left",starts_in:"in {d}",since:"since {t}",live_since:"live since {t} · {d}",viewers:"{n} viewers",min:"{n} min",hours:"{h} h",hours_min:"{h} h {m} min",today:"Today",tomorrow:"Tomorrow",yesterday:"Yesterday",now:"Now",favorite:"Favorite",series:"Record series",record:"Record",remind:"Remind me",recording:"Recording",scheduled:"Recording scheduled",cancel_timer:"Delete recording",dedup:"Detect repeats",dedup_subtitle:"by episode title",dedup_description:"by description",dedup_episode:"by season and episode",dedup_off:"off – record every airing",switch_on_tv:"Switch on TV",close:"Close",nothing_now:"None of your favorites is on right now.",upcoming_favorites:"Later for you",running_favorites:"On now for you",twitch_live:"Live on Twitch",no_data:"No programme data",not_loaded:"TV Planner is not set up.",read_only:"Only administrators can change this.",error:"Error",loading:"Loading …",search:"Search",no_results:"Nothing found",episode:"Episode",rec_title:"Recordings",rec_all:"All",rec_series:"Series",rec_movies:"Movies",rec_shows:"Shows",rec_new:"New",rec_planned:"Scheduled",rec_failed:"Failed",rec_folders:"{n} folders · {m} episodes",rec_count_movies:"{n} movies",rec_count_shows:"{n} shows",rec_episodes:"{n} episodes",rec_one_episode:"1 episode",rec_n_new:"{n} new",rec_new_badge:"new",rec_last:"last {d}",rec_recording_now:"Recording now: {t}",rec_stop:"Stop",rec_stop_confirm:"Stop this recording now? What was recorded so far is kept.",rec_group_rule:"Folders: series rule",rec_group_title:"Folders: title",rec_back:"Recordings",rec_mark_all:"Mark all as seen",rec_mark_seen:"Mark as seen",rec_mark_new:"Mark as new",rec_seen:"seen",rec_play_on:"Play on {p}",rec_playing:"Playing on {p}",rec_no_players:"No DLNA player found",rec_next:"Next recording: {d}",rec_more_planned:"+ {n} more scheduled",rec_series_active:"Series recording active",rec_series_rules:"Series recordings",rec_all_channels:"all channels",rec_not_on_recorder:"not created on Tvheadend",rec_external_rule:"created in Tvheadend",rec_stop_series:"Stop series recording",rec_stop_series_confirm:'Stop the series recording "{t}"? Recorded episodes are kept.',rec_nothing_planned:"No recordings scheduled.",rec_empty:"No recordings on the media server yet.",rec_no_new:"No new recordings.",rec_no_failed:"No failed recordings in the last 14 days.",rec_not_configured:"No media server set. Settings → Devices & services → TV Planner → Configure → Recordings.",rec_server_error:"Media server not reachable: {e}",rec_log_error:"Tvheadend not reachable, details are missing: {e}",rec_refresh:"Reload",e_title:"Title",e_mode:"Show",e_mode_channels:"All channels",e_mode_for_you:"For you (favorites + Twitch)",e_channels:"Channels (empty = all, order with the arrows)",e_max_items:"Max. items",e_show_progress:"Show progress",e_show_next:"Show next programme",e_hours_ahead:"Favorites of the next hours",e_media_player:"TV (to switch channels)",e_tap_action:"Tap",e_tap_details:"Open details",e_tap_switch:"Switch on TV",e_tap_none:"Nothing",e_twitch:"Include Twitch streamers",e_twitch_entities:"Twitch sensors (order = list)",e_twitch_todo:"… or order from a to-do list",e_twitch_sort:"Sort by",e_sort_list:"List order",e_sort_viewers:"Viewers",e_sort_started:"Live since",e_sort_name:"Name",e_twitch_max:"Only the first X streamers",e_times:"Times (next, HH:MM)",e_hour_width:"Width per hour (px)",e_row_height:"Row height (px)",e_height:"Height (px, 0 = automatic)",e_show_preview:"Show preview on top",e_days:"Days",e_all:"All",e_none:"None",e_show_scheduled:'Show the "Scheduled" tab',e_show_failed:'Show the "Failed" tab',e_group_by:"Build folders by",e_group_rule:"Series rule",e_group_title:"Title",e_players:"Players (empty = all DLNA players)"};function Fe(e,t,s={}){let i=("de"===(e?.locale?.language||e?.language||"en").slice(0,2)?je:We)[t]??We[t]??t;for(const[e,t]of Object.entries(s))i=i.replace(`{${e}}`,String(t));return i}const Be=a`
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
`,Ie=new Map;function Ze(e){return e.locale?.language||e.language||"en"}function qe(e,t){const s=function(e){if("server"===e.locale?.time_zone)return e.config.time_zone}(e),i="12"===e.locale?.time_format||"24"!==e.locale?.time_format&&void 0,r=`${Ze(e)}|${s}|${i}|${JSON.stringify(t)}`;let n=Ie.get(r);return n||(n=new Intl.DateTimeFormat(Ze(e),{...t,timeZone:s,hour12:i}),Ie.set(r,n)),n}function Ge(e,t){return qe(e,{hour:"2-digit",minute:"2-digit"}).format(1e3*t)}function Ke(e,t){const s=qe(e,{year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric",hourCycle:"h23"}),i={};for(const e of s.formatToParts(1e3*t))"literal"!==e.type&&(i[e.type]=Number(e.value));return 24===i.hour&&(i.hour=0),i}function Je(e,t){const s=Ke(e,t);return Date.UTC(s.year,s.month-1,s.day,s.hour,s.minute,s.second)/1e3-Math.floor(t)}function Xe(e,t,s=0){const i=Ke(e,t),r=Date.UTC(i.year,i.month-1,i.day+s)/1e3;let n=r-Je(e,r);return n=r-Je(e,n),n}function Ye(e,t,s){const[i,r]=s.split(":").map(e=>Number(e)),n=Ke(e,t),o=Date.UTC(n.year,n.month-1,n.day,i||0,r||0)/1e3;let a=o-Je(e,o);return a=o-Je(e,a),a}function Qe(e,t){const s=Math.max(0,Math.round(t/60));if(s<60)return Fe(e,"min",{n:s});const i=Math.floor(s/60),r=s%60;return r?Fe(e,"hours_min",{h:i,m:r}):Fe(e,"hours",{h:i})}function et(e,t,s){const i=Xe(e,s),r=Xe(e,t),n=Math.round((r-i)/86400);return 0===n?Fe(e,"today"):1===n?Fe(e,"tomorrow"):-1===n?Fe(e,"yesterday"):function(e,t){return qe(e,{weekday:"short",day:"numeric",month:"numeric"}).format(1e3*t)}(e,t)}function tt(){return Math.floor(Date.now()/1e3)}const st=new WeakMap;class it{static get(e){let t=st.get(e.connection);return t||(t=new it(e),st.set(e.connection,t)),t.hass=e,t}constructor(e){this.cache=new Map,this.listeners=new Set,this.version=0,this.hass=e}listen(e){return this.listeners.add(e),this.ensureSubscription(),()=>{this.listeners.delete(e)}}ensureSubscription(){this.unsubscribe||(this.unsubscribe=this.hass.connection.subscribeMessage(e=>this.changed(e.what),{type:"tv_planner/subscribe"}),this.unsubscribe.catch(()=>{this.unsubscribe=void 0,setTimeout(()=>{this.listeners.size&&this.ensureSubscription()},3e4)}))}changed(e){this.cache.clear(),(e.includes("epg")||e.includes("reload"))&&(this.infoPromise=void 0),e.includes("reload")&&(this.unsubscribe=void 0,setTimeout(()=>{this.ensureSubscription(),this.notify()},3e3)),this.notify()}notify(){this.version++;for(const e of this.listeners)e()}info(){return this.infoPromise||(this.infoPromise=this.hass.callWS({type:"tv_planner/info"}),this.infoPromise.catch(()=>{this.infoPromise=void 0})),this.infoPromise}programmes(e,t){const s=`${e}-${t}`,i=Date.now()/1e3,r=this.cache.get(s);if(r&&i-r.created<300)return r.promise;const n=this.hass.callWS({type:"tv_planner/programmes",start:e,end:t}).then(e=>e.channels);if(n.catch(()=>this.cache.delete(s)),this.cache.set(s,{promise:n,created:i}),this.cache.size>30){const e=[...this.cache.entries()].sort((e,t)=>e[1].created-t[1].created)[0];this.cache.delete(e[0])}return n}detail(e){return this.hass.callWS({type:"tv_planner/programme",programme_id:e})}search(e){return this.hass.callWS({type:"tv_planner/search",query:e,limit:50})}async addRule(e,t,s){const i={type:"tv_planner/rule/add",rule_type:e,programme_id:t};void 0!==s&&(i.channel=s),await this.hass.callWS(i)}async setDedup(e,t){await this.hass.callWS({type:"tv_planner/rule/update",rule_id:e,dedup:t})}async removeRule(e){await this.hass.callWS({type:"tv_planner/rule/remove",rule_id:e})}async removeTimer(e){await this.hass.callWS({type:"tv_planner/timer/remove",uuid:e})}async stopTimer(e){await this.hass.callWS({type:"tv_planner/timer/stop",uuid:e})}recordings(e=!1){return this.hass.callWS({type:"tv_planner/recordings",refresh:e})}async setWatched(e,t){await this.hass.callWS({type:"tv_planner/recording/watched",ids:e,watched:t})}}const rt=a`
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
`,nt=["subtitle","description","episode","off"];function ot(e,t,s){s.number&&e.callService("media_player","play_media",{entity_id:t,media_content_id:s.number,media_content_type:"channel"})}function at(e,t,s,i){const r=document.createElement("tv-planner-details");r.hass=e,r.programme=t,r.channel=s,r.mediaPlayer=i,document.body.appendChild(r)}let lt=class extends de{constructor(){super(...arguments),this.busy="",this.error="",this.keyHandler=e=>{"Escape"===e.key&&this.close()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.keyHandler),this.load()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.keyHandler)}async load(){const e=it.get(this.hass);try{[this.detail,this.info]=await Promise.all([e.detail(this.programme.id),e.info()])}catch(e){this.error=e?.message||Fe(this.hass,"error")}}close(){this.remove()}async toggle(e){const t=it.get(this.hass),s=this.detail?.f??this.programme.f??{},i=s[e],r={fav:"favorite",series:"series",once:"once",rem:"reminder"}[e];this.busy=e,this.error="";try{i?await t.removeRule(i):"once"===e&&s.dvr?await t.removeTimer(s.dvr):await t.addRule(r,this.programme.id,"fav"===e||"series"===e?null:void 0),this.detail=await t.detail(this.programme.id)}catch(e){this.error=e?.message||Fe(this.hass,"error")}finally{this.busy=""}}async setDedup(e){const t=this.detail?.f?.series;if(!t)return;const s=it.get(this.hass);this.busy="dedup",this.error="";try{await s.setDedup(t,e),this.detail=await s.detail(this.programme.id)}catch(e){this.error=e?.message||Fe(this.hass,"error")}finally{this.busy=""}}renderDedup(e){const t=this.detail?.dedup;if(!this.detail?.f?.series||!t)return G;const s=e=>Fe(this.hass,`dedup_${e}`);return I`<div class="dedup">
      <span class="muted">${Fe(this.hass,"dedup")}</span>
      ${e?I`<select
            .value=${t}
            ?disabled=${!!this.busy}
            @change=${e=>this.setDedup(e.target.value)}
          >
            ${nt.map(e=>I`<option value=${e} ?selected=${e===t}>${s(e)}</option>`)}
          </select>`:I`<span>${s(t)}</span>`}
    </div>`}async cancelTimer(){const e=this.detail?.f?.dvr;if(e){this.busy="timer";try{await it.get(this.hass).removeTimer(e),this.detail=await it.get(this.hass).detail(this.programme.id)}catch(e){this.error=e?.message||Fe(this.hass,"error")}finally{this.busy=""}}}render(){const e=this.detail??this.programme,t=this.detail?.channel??this.channel,s=tt(),i=e.s<=s&&e.e>s,r=e.e<=s,n=this.detail?.f??e.f??{},o=this.info?.can_edit??!1,a=!!this.detail?.can_record&&!r,l=[e.ep,...(e.c??[]).slice(0,3),Qe(this.hass,e.e-e.s)].filter(Boolean);return I`
      <div class="backdrop" @click=${()=>this.close()}></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label=${e.t}>
        <button class="close" @click=${()=>this.close()} aria-label=${Fe(this.hass,"close")}>
          ${Oe(ye,"icon")}
        </button>
        ${e.img?I`<div class="image" style="background-image:url('${e.img}')"></div>`:G}
        <div class="body">
          <div class="channel">
            ${Ve(t)}
            <div>
              <div class="ch-name">${t?.name??""}</div>
              <div class="muted">
                ${et(this.hass,e.s,s)}, ${Ge(this.hass,e.s)} –
                ${Ge(this.hass,e.e)}
              </div>
            </div>
          </div>
          <h2>${e.t}</h2>
          ${e.st?I`<div class="subtitle">${e.st}</div>`:G}
          <div class="meta muted">${l.join(" · ")}</div>
          ${i?I`<div class="progress big">
                <div style="width:${(s-e.s)/(e.e-e.s)*100}%"></div>
              </div>`:G}
          ${n.rec?I`<div class="rec-state">
                <span class="rec-dot ${"scheduled"===n.rec?"scheduled":""}"></span>
                ${Fe(this.hass,"recording"===n.rec?"recording":"scheduled")}
                ${o&&n.dvr&&!n.once&&!n.series?I`<button class="link" @click=${()=>this.cancelTimer()}>
                      ${Fe(this.hass,"cancel_timer")}
                    </button>`:G}
              </div>`:G}
          ${this.detail?.d?I`<p class="desc">${this.detail.d}</p>`:G}
          <div class="actions">
            ${this.action("fav",_e,Fe(this.hass,"favorite"),!!n.fav,o)}
            ${this.info?.dvr?I`${this.action("series",be,Fe(this.hass,"series"),!!n.series,o&&!!this.detail?.can_record)}
                ${this.action("once",we,Fe(this.hass,"record"),!!n.once||!!n.rec&&!n.series,o&&a)}`:G}
            ${r?G:this.action("rem",$e,Fe(this.hass,"remind"),!!n.rem,o)}
            ${this.mediaPlayer&&t?.number?I`<button
                  class="action tv"
                  @click=${()=>{ot(this.hass,this.mediaPlayer,t),this.close()}}
                >
                  ${Oe(xe,"icon")}<span>${Fe(this.hass,"switch_on_tv")}</span>
                </button>`:G}
          </div>
          ${this.renderDedup(o)}
          ${!o&&this.info?I`<div class="muted small">${Fe(this.hass,"read_only")}</div>`:G}
          ${this.error?I`<div class="error">${this.error}</div>`:G}
        </div>
      </div>
    `}action(e,t,s,i,r){return I`<button
      class="action ${e}"
      aria-pressed=${i?"true":"false"}
      ?disabled=${!r||!!this.busy}
      @click=${()=>this.toggle(e)}
    >
      ${Oe(t,"icon")}<span>${s}</span>
    </button>`}};lt.styles=[Be,rt],e([ge({attribute:!1})],lt.prototype,"hass",void 0),e([ge({attribute:!1})],lt.prototype,"programme",void 0),e([ge({attribute:!1})],lt.prototype,"channel",void 0),e([ge({attribute:!1})],lt.prototype,"mediaPlayer",void 0),e([ve()],lt.prototype,"detail",void 0),e([ve()],lt.prototype,"info",void 0),e([ve()],lt.prototype,"busy",void 0),e([ve()],lt.prototype,"error",void 0),lt=e([pe("tv-planner-details")],lt);class ct extends de{constructor(){super(...arguments),this.now=tt(),this.loadedWindow="",this.loading=!1,this.reloadPending=!1}setConfig(e){if(!e)throw new Error("Invalid configuration");this.config=e,this.loadedWindow=""}connectedCallback(){super.connectedCallback(),this.timer=window.setInterval(()=>{this.now=tt(),this.maybeLoad()},2e4),this.hass&&this.attach()}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this.timer),this.unlisten?.(),this.unlisten=void 0}attach(){if(this.unlisten||!this.hass)return;const e=it.get(this.hass);this.unlisten=e.listen(()=>this.dataChanged())}dataChanged(){this.loadedWindow="",this.maybeLoad()}willUpdate(e){e.has("hass")&&this.hass&&(this.isConnected&&this.attach(),this.info&&this.loadedWindow||this.maybeLoad())}async maybeLoad(){if(!this.hass||!this.config)return;if(this.loading)return void(this.reloadPending=!0);const e=this.window(),t=e?`${e[0]}-${e[1]}`:"none";if(t===this.loadedWindow&&this.info)return;this.loading=!0;const s=it.get(this.hass);try{const[i,r]=await Promise.all([s.info(),e?s.programmes(e[0],e[1]):Promise.resolve({})]);this.info=i,this.data=r,this.error=void 0,this.loadedWindow=t}catch(e){this.error="not_loaded"===e?.code?Fe(this.hass,"not_loaded"):e?.message||String(e)}finally{this.loading=!1,this.reloadPending&&(this.reloadPending=!1,this.maybeLoad())}}channels(){const e=this.info?.channels??[],t=this.config.channels;if(!t?.length)return e;const s=new Map(e.map(e=>[e.key,e]));return t.map(e=>s.get(e)).filter(e=>!!e)}channel(e){return this.info?.channels.find(t=>t.key===e)}current(e,t=this.now){return this.data?.[e]?.find(e=>e.s<=t&&e.e>t)}following(e,t){return this.data?.[e]?.find(e=>e.s>=t)}tap(e,t){if(!this.hass)return;const s=this.config.tap_action??"details";"none"!==s&&("switch"===s&&this.config.media_player&&t?.number?ot(this.hass,this.config.media_player,t):at(this.hass,e,t,this.config.media_player))}renderMessage(){return this.error?I`<div class="message">${this.error}</div>`:this.info?null:I`<div class="message">${Fe(this.hass,"loading")}</div>`}}e([ge({attribute:!1})],ct.prototype,"hass",void 0),e([ve()],ct.prototype,"config",void 0),e([ve()],ct.prototype,"info",void 0),e([ve()],ct.prototype,"data",void 0),e([ve()],ct.prototype,"error",void 0),e([ve()],ct.prototype,"now",void 0);let dt=class extends ct{constructor(){super(...arguments),this.todoFetched=0}static getStubConfig(){return{mode:"channels",show_progress:!0}}static async getConfigElement(){return await Promise.resolve().then(function(){return Mt}),document.createElement("tv-planner-card-editor")}getCardSize(){return Math.min(2+(this.config?.max_items??6),12)}window(){const e=this.now-this.now%3600;return[e-21600,e+3600*(("for_you"===this.config.mode?this.config.hours_ahead??12:4)+1)]}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.todoTimer)}render(){if(!this.config)return G;const e="for_you"===this.config.mode,t=this.config.title??Fe(this.hass,e?"for_you_title":"now_title");return I`<ha-card>
      <div class="header">
        <div class="title">${t}</div>
        <div class="clock">${this.hass?Ge(this.hass,this.now):""}</div>
      </div>
      ${this.renderMessage()??(e?this.renderForYou():this.renderChannels())}
    </ha-card>`}renderChannels(){const e=this.channels().map(e=>({channel:e,programme:this.current(e.key)})).slice(0,this.config.max_items??50);return e.length?I`<div class="list">${e.map(e=>this.row(e.channel,e.programme))}</div>`:I`<div class="message">${Fe(this.hass,"no_data")}</div>`}row(e,t,s){if(!this.hass)return G;const i=t&&!1!==this.config.show_next?this.following(e.key,t.e):void 0,r=t?(this.now-t.s)/(t.e-t.s):0;return I`<div
      class="row ${t?"clickable":""}"
      @click=${()=>t&&this.tap(t,e)}
    >
      ${Ve(e)}
      <div class="main">
        ${t?I`<div class="title-line">
                <span class="ptitle ellipsis">${t.t}</span>${Ue(t.f)}
              </div>
              <div class="sub ellipsis muted">
                ${s??I`${Ge(this.hass,t.s)} – ${Ge(this.hass,t.e)}`}${t.st?I` · ${t.st}`:G}
              </div>
              ${!1!==this.config.show_progress?I`<div class="progress-line">
                    <div class="progress"><div style="width:${100*Math.min(r,1)}%"></div></div>
                    <span class="left muted">${Fe(this.hass,"left",{d:Qe(this.hass,t.e-this.now)})}</span>
                  </div>`:G}
              ${i?I`<div class="next ellipsis muted">
                    ${Fe(this.hass,"then")} ${Ge(this.hass,i.s)} · ${i.t}
                  </div>`:G}`:I`<div class="muted">${Fe(this.hass,"no_data")}</div>`}
      </div>
    </div>`}renderForYou(){const e=this.hass,t=[],s=[],i=this.now+3600*(this.config.hours_ahead??12);for(const e of this.channels())for(const r of this.data?.[e.key]??[])(r.f?.fav||r.f?.rem||r.f?.rec||r.f?.once)&&(r.s<=this.now&&r.e>this.now?t.push([e,r]):r.s>this.now&&r.s<i&&s.push([e,r]));s.sort((e,t)=>e[1].s-t[1].s);const r=this.config.max_items??6,n=this.streams(),o=!t.length&&!n.length;return I`
      ${t.length?I`<div class="section">${Fe(e,"running_favorites")}</div>
            <div class="list">${t.slice(0,r).map(([e,t])=>this.row(e,t))}</div>`:G}
      ${n.length?I`<div class="section">${Oe(ke,"flag twitch")} ${Fe(e,"twitch_live")}</div>
            <div class="list">${n.map(e=>this.streamRow(e))}</div>`:G}
      ${o?I`<div class="message">${Fe(e,"nothing_now")}</div>`:G}
      ${s.length?I`<div class="section">${Fe(e,"upcoming_favorites")}</div>
            <div class="list compact">
              ${s.slice(0,r).map(([t,s])=>I`<div class="later clickable" @click=${()=>this.tap(s,t)}>
                  <span class="time">${Ge(e,s.s)}</span>
                  ${Ve(t)}
                  <span class="ptitle ellipsis">${s.t}</span>
                  ${Ue(s.f)}
                </div>`)}
            </div>`:G}
    `}twitchCandidates(){const e=this.hass,t=this.config.twitch??{};if(t.entities?.length)return t.entities;const s=Object.keys(e.states).filter(t=>t.startsWith("sensor.")&&("twitch"===e.entities?.[t]?.platform||"channel_picture"in e.states[t].attributes&&"followers"in e.states[t].attributes));if(!t.todo)return s;if(!this.todoOrder)return[];const i=new Map;for(const t of s){const s=String(e.states[t].attributes.friendly_name??"").toLowerCase();i.set(s,t),i.set(t.toLowerCase(),t),i.set(t.split(".")[1].toLowerCase(),t)}return this.todoOrder.map(e=>i.get(e.trim().toLowerCase())).filter(e=>!!e)}async loadTodoOrder(){const e=this.config.twitch?.todo;if(e&&this.hass){this.todoFetched=Date.now();try{const t=await this.hass.callWS({type:"todo/item/list",entity_id:e});this.todoOrder=t.items.filter(e=>"completed"!==e.status).map(e=>e.summary)}catch{this.todoOrder=[]}}}streams(){const e=this.hass,t=this.config.twitch;if(!t||!1===t.show)return[];t.todo&&Date.now()-this.todoFetched>6e4&&(window.clearTimeout(this.todoTimer),this.todoTimer=window.setTimeout(()=>this.loadTodoOrder(),0));let s=this.twitchCandidates().map(t=>e.states[t]).filter(e=>!!e&&"streaming"===e.state).map(e=>({entity:e,name:String(e.attributes.friendly_name??e.entity_id),started:e.attributes.started_at?Date.parse(e.attributes.started_at)/1e3:0,viewers:Number(e.attributes.viewers??0)}));const i=t.sort??"list";return"viewers"===i?s.sort((e,t)=>t.viewers-e.viewers):"started"===i?s.sort((e,t)=>e.started-t.started):"name"===i&&s.sort((e,t)=>e.name.localeCompare(t.name)),t.max&&(s=s.slice(0,t.max)),s}streamRow(e){const t=this.hass,s=e.entity.attributes,i=s.channel_picture||s.entity_picture;return I`<div
      class="row clickable"
      @click=${()=>this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entity.entity_id},bubbles:!0,composed:!0}))}
    >
      <div class="avatar">
        ${i?I`<img src=${i} alt="" referrerpolicy="no-referrer" />`:Oe(Ae,"flag")}
        <span class="live">LIVE</span>
      </div>
      <div class="main">
        <div class="title-line"><span class="ptitle ellipsis">${e.name}</span></div>
        <div class="sub ellipsis muted">${[s.game,s.title].filter(Boolean).join(" · ")}</div>
        <div class="sub ellipsis muted">
          ${e.started?Fe(t,"live_since",{t:Ge(t,e.started),d:Qe(t,this.now-e.started)}):G}${e.viewers?I` · ${Fe(t,"viewers",{n:e.viewers})}`:G}
        </div>
      </div>
    </div>`}};dt.styles=[Be,a`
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
    `],e([ve()],dt.prototype,"todoOrder",void 0),dt=e([pe("tv-planner-now-card")],dt);const ht=["next","20:15","22:00"];let pt=class extends ct{constructor(){super(...arguments),this.selected=0}static getStubConfig(){return{times:ht}}static async getConfigElement(){return await Promise.resolve().then(function(){return Mt}),document.createElement("tv-planner-card-editor")}getCardSize(){return Math.min(2+(this.config?.max_items??6),12)}get times(){const e=(this.config.times??ht).filter(e=>"next"===e||/^\d{1,2}:\d{2}$/.test(e));return e.length?e:ht}target(){const e=this.times[Math.min(this.selected,this.times.length-1)];if("next"===e||!this.hass)return null;let t=Ye(this.hass,this.now,e);return t+7200<this.now&&(t=Ye(this.hass,this.now+86400,e)),t}window(){const e=this.target()??this.now,t=e-e%3600;return[t-21600,t+21600]}pick(e){const t=this.target();if(null===t){const t=this.current(e);return this.following(e,t?t.e:this.now)}return this.current(e,t)??this.following(e,t)}render(){if(!this.config)return G;const e=this.hass,t=this.target();return I`<ha-card>
      <div class="header">
        <div class="title">${this.config.title??Fe(e,"next_title")}</div>
        ${null!==t&&e?I`<div class="clock">${et(e,t,this.now)}</div>`:G}
      </div>
      ${this.times.length>1?I`<div class="tabs">
            ${this.times.map((t,s)=>I`<button
                class="chip"
                aria-pressed=${s===this.selected?"true":"false"}
                @click=${()=>{this.selected=s,this.maybeLoad()}}
              >
                ${"next"===t?Fe(e,"after"):t}
              </button>`)}
          </div>`:G}
      ${this.renderMessage()??this.renderList()}
    </ha-card>`}renderList(){const e=this.hass,t=this.channels().map(e=>({channel:e,programme:this.pick(e.key)})).filter(e=>e.programme).slice(0,this.config.max_items??50);return t.length?I`<div class="list">
      ${t.map(({channel:t,programme:s})=>{const i=s,r=i.s>this.now?Fe(e,"starts_in",{d:Qe(e,i.s-this.now)}):"";return I`<div class="row clickable" @click=${()=>this.tap(i,t)}>
          ${Ve(t)}
          <div class="time"><div class="start">${Ge(e,i.s)}</div></div>
          <div class="main">
            <div class="title-line"><span class="ptitle ellipsis">${i.t}</span>${Ue(i.f)}</div>
            <div class="sub ellipsis muted">
              ${[r,Qe(e,i.e-i.s),i.st].filter(Boolean).join(" · ")}
            </div>
          </div>
        </div>`})}
    </div>`:I`<div class="message">${Fe(e,"no_data")}</div>`}};pt.styles=[Be,a`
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
    `],e([ve()],pt.prototype,"selected",void 0),pt=e([pe("tv-planner-next-card")],pt);const ut=76;let mt=class extends ct{constructor(){super(...arguments),this.day=0,this.searching=!1,this.scrollDay=-1,this.gridLeft=0,this.details=new Map}static getStubConfig(){return{show_preview:!0}}static async getConfigElement(){return await Promise.resolve().then(function(){return Mt}),document.createElement("tv-planner-card-editor")}getCardSize(){return 10}getGridOptions(){return{columns:"full",rows:8,min_rows:4}}get pxPerSecond(){return(this.config.hour_width??240)/3600}get rowHeight(){return this.config.row_height??56}dayStart(){return this.hass?Xe(this.hass,this.now,this.day):this.now}window(){const e=this.dayStart();return[e-14400,e+97200]}updated(e){super.updated(e),e.has("searching")&&this.searching&&this.searchInput?.focus();const t=this.scroller;this.data&&t&&(t===this.scrollEl||(this.scrollEl=t,this.scrollDay!==this.day)?this.scrollDay!==this.day&&(this.scrollDay=this.day,this.scrollToNow(!1)):t.scrollLeft=this.gridLeft)}scrollToNow(e=!0){if(!this.scroller)return;const t=this.dayStart(),s=this.scroller.clientWidth-ut,i=((0===this.day?this.now:t+64800)-t)*this.pxPerSecond-.25*s;this.scroller.scrollTo({left:Math.max(0,i),behavior:e?"smooth":"auto"})}goNow(){this.closeSearch(),0===this.day?this.updateComplete.then(()=>this.scrollToNow()):this.setDay(0)}toggleSearch(){const e=this.searchOpenOnPress??this.searching;this.searchOpenOnPress=void 0,e?this.closeSearch():this.searching=!0}closeSearch(){this.searching&&(this.searching=!1,this.results=void 0)}setDay(e){this.day=e,this.focused=void 0,this.preview=void 0,this.maybeLoad()}focusProgramme(e,t){if(this.focused?.programme.id===e.id)return;if(this.focused={programme:e,channel:t},!1===this.config.show_preview||!this.hass)return;window.clearTimeout(this.previewTimer);const s=this.details.get(e.id);this.preview=s,s||(this.previewTimer=window.setTimeout(async()=>{try{const t=await it.get(this.hass).detail(e.id);this.details.set(e.id,t),this.focused?.programme.id===e.id&&(this.preview=t)}catch{}},250))}async search(e){if(this.hass)if(e.trim().length<2)this.results=void 0;else try{this.results=await it.get(this.hass).search(e)}catch{this.results=[]}}render(){if(!this.config)return G;const e=this.hass,t=Math.max(1,Math.min(this.config.days??this.info?.days_ahead??7,14));return I`<ha-card>
      <div class="header">
        <div class="title">${this.config.title??Fe(e,"epg_title")}</div>
        <div class="clock">${e?Ge(e,this.now):""}</div>
      </div>
      <div class="toolbar">
        <button class="chip now-btn" @click=${()=>this.goNow()}>
          ${Fe(e,"now")}
        </button>
        ${this.searching?I`<div class="search">
              <input
                type="search"
                placeholder=${Fe(e,"search")}
                @input=${e=>this.search(e.target.value)}
                @keydown=${e=>{"Escape"===e.key&&(e.stopPropagation(),this.closeSearch())}}
                @blur=${e=>{e.target.value.trim()||this.closeSearch()}}
              />
            </div>`:I`<div class="days">
              ${e?Array.from({length:t},(e,t)=>t).map(t=>I`<button
                      class="chip"
                      aria-pressed=${t===this.day?"true":"false"}
                      @click=${()=>this.setDay(t)}
                    >
                      ${et(e,Xe(e,this.now,t)+43200,this.now)}
                    </button>`):G}
            </div>`}
        <button
          class="icon-btn"
          aria-label=${this.searching?Fe(e,"close"):Fe(e,"search")}
          title=${this.searching?Fe(e,"close"):Fe(e,"search")}
          aria-pressed=${this.searching?"true":"false"}
          @pointerdown=${()=>this.searchOpenOnPress=this.searching}
          @click=${()=>this.toggleSearch()}
        >
          ${Oe(this.searching?ye:Ne,"icon")}
        </button>
      </div>
      ${this.renderMessage()??(this.searching&&this.results?this.renderResults():I`${this.renderPreview()}${this.renderGrid()}`)}
    </ha-card>`}renderResults(){const e=this.hass;return this.results?.length?I`<div class="results">
      ${this.results.map(t=>{const s=this.channel(t.ch??"");return I`<div class="result" @click=${()=>this.tap(t,s)}>
          <div class="when">
            <div class="muted small">${et(e,t.s,this.now)}</div>
            <div class="strong">${Ge(e,t.s)}</div>
          </div>
          ${Ve(s)}
          <div class="main">
            <div class="strong ellipsis">${t.t} ${Ue(t.f)}</div>
            ${t.st?I`<div class="muted small ellipsis">${t.st}</div>`:G}
          </div>
        </div>`})}
    </div>`:I`<div class="message">${Fe(e,"no_results")}</div>`}renderPreview(){if(!1===this.config.show_preview||!this.hass)return G;let e=this.focused;if(!e){const t=this.channels()[0],s=t?this.current(t.key):void 0;t&&s&&(e={channel:t,programme:s})}if(!e)return I`<div class="preview"></div>`;const t=this.hass,s=this.preview?.id===e.programme.id?this.preview:e.programme,i=s.s<=this.now&&s.e>this.now,r="d"in s?s.d:null,n=[s.ep,s.st].filter(Boolean).join(" · ");return I`<div class="preview" @click=${()=>this.tap(e.programme,e.channel)}>
      ${s.img?I`<div class="pimg" style="background-image:url('${s.img}')"></div>`:G}
      <div class="pmain">
        <div class="pmeta muted">
          <span class="ellipsis">
            ${e.channel.name} · ${et(t,s.s,this.now)} ${Ge(t,s.s)} –
            ${Ge(t,s.e)} · ${Qe(t,s.e-s.s)}
          </span>
          ${i?I`<div class="progress pprog"><div style="width:${(this.now-s.s)/(s.e-s.s)*100}%"></div></div>`:G}
        </div>
        <div class="ptitle ellipsis">${s.t} ${Ue(s.f)}</div>
        ${n?I`<div class="psub ellipsis">${n}</div>`:G}
        ${r?I`<div class="pdesc muted">${r}</div>`:G}
      </div>
    </div>`}renderGrid(){const e=this.hass,t=this.channels();if(!t.length)return I`<div class="message">${Fe(e,"no_data")}</div>`;const s=this.dayStart(),i=s+97200,r=this.pxPerSecond,n=(i-s)*r,o=this.now>=s&&this.now<i?(this.now-s)*r:null,a=[];for(let e=s;e<=i;e+=1800)a.push(e);const l=this.config.height?`${this.config.height}px`:"auto";return I`<div
      class="scroller"
      style="max-height:${l}"
      @scroll=${e=>this.gridLeft=e.target.scrollLeft}
    >
      <div class="canvas" style="width:${n+ut}px">
        <div class="ruler" style="height:${30}px">
          <div class="corner" style="width:${ut}px"></div>
          <div class="ticks" style="width:${n}px">
            ${a.map(t=>{const i=(t-s)*r,n=null!==o&&Math.abs(i-o)<44;return I`<div class="tick ${(t-s)%3600==0?"full":""}" style="left:${i}px">
                ${n?G:I`<span>${Ge(e,t)}</span>`}
              </div>`})}
            ${null!==o?I`<div class="now-bubble" style="left:${o}px">${Ge(e,this.now)}</div>`:G}
          </div>
        </div>
        <div class="rows">
          ${t.map(e=>this.renderRow(e,s,i,r,o))}
          ${null!==o?I`<div class="now-line" style="left:${ut+o}px"></div>`:G}
        </div>
      </div>
    </div>`}renderRow(e,t,s,i,r){const n=this.hass,o=(this.data?.[e.key]??[]).filter(e=>e.e>t&&e.s<s);return I`<div class="row" style="height:${this.rowHeight}px">
      <div class="channel" style="width:${ut}px" title=${e.name}>
        ${Ve(e)}
      </div>
      <div class="cells">
        ${o.map(o=>{const a=(Math.max(o.s,t)-t)*i,l=(Math.min(o.e,s)-t)*i,c=Math.max(l-a,2),d=null!==r&&o.s<=this.now&&o.e>this.now,h=o.e<=this.now,p=d?r-a:0,u=d&&l-r>=110,m=u?p+8:8,g=this.focused?.programme.id===o.id;return I`<button
            class="cell ${d?"running":""} ${h?"past":""} ${g?"focused":""} ${o.f?.fav?"fav":""}"
            style="left:${a}px;width:${c}px"
            title=${`${Ge(n,o.s)} ${o.t}`}
            @mouseenter=${()=>this.focusProgramme(o,e)}
            @focus=${()=>this.focusProgramme(o,e)}
            @click=${()=>this.tap(o,e)}
          >
            ${d?I`<span class="elapsed" style="width:${p}px"></span>`:G}
            ${c>24?I`<span class="inner ${u?"":"sticky"}" style="padding-left:${m}px">
                  <span class="ctitle">${o.t}</span>
                  <span class="ctime">${Ge(n,o.s)} ${Ue(o.f)}</span>
                </span>`:G}
          </button>`})}
      </div>
    </div>`}};mt.styles=[Be,a`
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
        left: ${o(ut)}px;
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
    `],e([ve()],mt.prototype,"day",void 0),e([ve()],mt.prototype,"focused",void 0),e([ve()],mt.prototype,"preview",void 0),e([ve()],mt.prototype,"searching",void 0),e([ve()],mt.prototype,"results",void 0),e([fe(".scroller")],mt.prototype,"scroller",void 0),e([fe(".search input")],mt.prototype,"searchInput",void 0),mt=e([pe("tv-planner-epg-card")],mt);const gt=/^(filme?|films?|movies?|kino|spielfilme?)$/i;function vt(e){return e.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim()}function ft(e){if(e.folder.length&&gt.test(e.folder[0]))return!0;if(e.episode||e.series)return!1;const t=e.start&&e.stop?(e.stop-e.start)/60:0;return t>=75||function(e){return(e.genre??[]).some(e=>e>=16&&e<=31)}(e)&&t>=60}function _t(e,t){return"title"===t?[`t:${vt(e.title)}`,e.title]:e.series?[`s:${e.series}`,e.series_title||e.title]:e.folder.length>=2?[`f:${e.folder.join("/")}`,e.folder[e.folder.length-1]]:null}function wt(e){return[...e].sort((e,t)=>(t.start??0)-(e.start??0))}function bt(e,t,s,i){const r=wt(i),n=new Set(r.map(e=>e.series??"")),o=new Set(r.map(e=>e.channel??e.channel_name??"")),a=r[0];return{key:e,kind:t,title:s,items:r,latest:a?.start??0,unseen:r.filter(e=>!e.watched).length,series:1===n.size?a.series??null:null,channel:1===o.size?a.channel??null:null,channelName:1===o.size?a.channel_name??null:null,image:r.find(e=>e.image)?.image??null}}function $t(e){if(!e)return"";const t=e.match(/(\d+)\D+?(\d+)/);if(t&&/season|staffel|^s\d/i.test(e))return`S${Number(t[1])} E${Number(t[2])}`;const s=e.match(/(?:episode|folge|^e)\D*(\d+)/i);return s?`E${Number(s[1])}`:e}function xt(e,t){if(e)return`background-image:url('${encodeURI(e).replace(/'/g,"%27")}')`;const s=function(e){let t=0;for(const s of e)t=(31*t+s.charCodeAt(0))%360;return t}(t);return`background-image:linear-gradient(135deg, hsl(${s} 45% 34%), hsl(${(s+40)%360} 40% 18%))`}function yt(e,t){return e.states[t]?.attributes?.friendly_name??t}let kt=class extends de{constructor(){super(...arguments),this.players=[],this.busy=!1,this.error="",this.message="",this.keyHandler=e=>{"Escape"===e.key&&this.remove()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.keyHandler)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.keyHandler)}async play(e){this.busy=!0,this.error="";try{await this.hass.callService("media_player","play_media",{entity_id:e,media_content_id:this.item.uri,media_content_type:this.item.type}),this.message=Fe(this.hass,"rec_playing",{p:yt(this.hass,e)})}catch(e){this.error=e?.message||Fe(this.hass,"error")}finally{this.busy=!1}}async setWatched(e){this.busy=!0,this.error="";try{await it.get(this.hass).setWatched([this.item.id],e),this.item={...this.item,watched:e}}catch(e){this.error=e?.message||Fe(this.hass,"error")}finally{this.busy=!1}}render(){const e=this.hass,t=this.item,s=tt(),i=null!=t.start?`${et(e,t.start,s)}, ${Ge(e,t.start)}${t.stop?` – ${Ge(e,t.stop)}`:""}`:"",r=[$t(t.episode),t.year?String(t.year):"",t.start&&t.stop?Qe(e,t.stop-t.start):""].filter(Boolean),n=this.channel?.name??t.channel_name??"";return I`
      <div class="backdrop" @click=${()=>this.remove()}></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label=${t.title}>
        <button class="close" @click=${()=>this.remove()} aria-label=${Fe(e,"close")}>
          ${Oe(ye,"icon")}
        </button>
        <div class="image" style=${xt(t.image,t.series_title||t.title)}></div>
        <div class="body">
          ${n||i?I`<div class="channel">
                ${this.channel?Ve(this.channel):G}
                <div>
                  <div class="ch-name">${n}</div>
                  <div class="muted">${i}</div>
                </div>
              </div>`:G}
          <h2>${t.title}</h2>
          ${t.subtitle?I`<div class="subtitle">${t.subtitle}</div>`:G}
          ${r.length?I`<div class="meta muted">${r.join(" · ")}</div>`:G}
          ${t.description?I`<p class="desc">${t.description}</p>`:G}
          <div class="path muted">${[...t.folder,t.title].join(" / ")}</div>
          <div class="actions">
            ${this.players.map(t=>I`<button
                class="action tv"
                ?disabled=${this.busy||"unavailable"===e.states[t]?.state}
                @click=${()=>this.play(t)}
              >
                ${Oe(Ee,"icon")}<span>${Fe(e,"rec_play_on",{p:yt(e,t)})}</span>
              </button>`)}
            <button class="action" ?disabled=${this.busy} @click=${()=>this.setWatched(!t.watched)}>
              ${Oe(t.watched?Me:Le,"icon")}
              <span>${Fe(e,t.watched?"rec_mark_new":"rec_mark_seen")}</span>
            </button>
          </div>
          ${this.players.length?G:I`<div class="muted small">${Fe(e,"rec_no_players")}</div>`}
          ${this.message?I`<div class="ok">${this.message}</div>`:G}
          ${this.error?I`<div class="error">${this.error}</div>`:G}
        </div>
      </div>
    `}};kt.styles=[Be,rt,a`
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
    `],e([ge({attribute:!1})],kt.prototype,"hass",void 0),e([ge({attribute:!1})],kt.prototype,"item",void 0),e([ge({attribute:!1})],kt.prototype,"channel",void 0),e([ge({attribute:!1})],kt.prototype,"players",void 0),e([ve()],kt.prototype,"busy",void 0),e([ve()],kt.prototype,"error",void 0),e([ve()],kt.prototype,"message",void 0),kt=e([pe("tv-planner-recording")],kt);const At=["subtitle","description","episode","off"],St="tv-planner-recordings-group";let Ct,Et=class extends ct{constructor(){super(...arguments),this.tab="all",this.searching=!1,this.query="",this.groupMode="rule",this.busy="",this.recLoading=!1,this.recPending=!1,this.recLoadedAt=0}static getStubConfig(){return{}}static async getConfigElement(){return await Promise.resolve().then(function(){return Mt}),document.createElement("tv-planner-card-editor")}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:8,min_rows:4}}setConfig(e){super.setConfig(e);const t=window.localStorage?.getItem(St);this.groupMode="rule"===t||"title"===t?t:e.group_by??"rule"}window(){return null}dataChanged(){super.dataChanged(),this.loadRecordings()}willUpdate(e){super.willUpdate(e),e.has("hass")&&this.hass&&!this.rec&&!this.recLoading&&this.loadRecordings(),e.has("now")&&this.rec&&this.now-this.recLoadedAt>300&&this.loadRecordings()}updated(e){super.updated(e),e.has("searching")&&this.searching&&this.searchInput?.focus()}async loadRecordings(e=!1){if(this.hass)if(this.recLoading)this.recPending=!0;else{this.recLoading=!0;try{this.rec=await it.get(this.hass).recordings(e),this.recError=void 0}catch(e){this.recError="not_loaded"===e?.code?Fe(this.hass,"not_loaded"):e?.message||String(e)}finally{this.recLoading=!1,this.recLoadedAt=this.now,this.recPending&&(this.recPending=!1,this.loadRecordings())}}}players(){if(this.config.players?.length)return this.config.players;const e=this.hass?.entities??{};return Object.values(e).filter(e=>"dlna_dmr"===e.platform&&e.entity_id.startsWith("media_player.")).map(e=>e.entity_id).sort()}setGroupMode(e){this.groupMode=e,this.folder=void 0,window.localStorage?.setItem(St,e)}setTab(e){this.tab=e,this.folder=void 0}toggleSearch(){const e=this.searchOpenOnPress??this.searching;this.searchOpenOnPress=void 0,this.searching=!e,e&&(this.query="")}open(e){this.hass&&function(e,t,s,i){const r=document.createElement("tv-planner-recording");r.hass=e,r.item=t,r.channel=s,r.players=i,document.body.appendChild(r)}(this.hass,e,e.channel?this.channel(e.channel):void 0,this.players())}async run(e,t){this.busy=e;try{await t(),await this.loadRecordings()}catch(e){window.alert(e?.message||Fe(this.hass,"error"))}finally{this.busy=""}}store(){return it.get(this.hass)}render(){if(!this.config)return G;const e=this.hass,t=this.rec,s=t?function(e,t){const s=new Map,i=[];for(const r of e){const e=_t(r,t);if(!e){i.push(r);continue}const n=s.get(e[0])??{title:e[1],items:[]};n.items.push(r),s.set(e[0],n)}const r=[];for(const[e,n]of s){const s=1===n.items.length?n.items[0]:null;"title"===t&&s&&!s.episode&&!s.series&&s.folder.length<2?i.push(s):r.push(bt(e,"folder",n.title,n.items))}r.sort((e,t)=>t.latest-e.latest);for(const e of wt(i))r.push(bt(`i:${e.id}`,ft(e)?"movie":"show",e.title,[e]));return r}(t.items,this.groupMode):[],i=this.folder?s.find(e=>e.key===this.folder):void 0,r=this.config.height?`max-height:${this.config.height}px`:"";return I`<ha-card>
      <div class="header">
        <div class="title">${this.config.title??Fe(e,"rec_title")}</div>
        <button
          class="icon-btn"
          title=${Fe(e,"rec_refresh")}
          aria-label=${Fe(e,"rec_refresh")}
          @click=${()=>this.loadRecordings(!0)}
        >
          ${Oe(Te,"icon")}
        </button>
      </div>
      ${t?this.renderRunning(t):G}
      ${i?this.renderFolderBar(i):this.renderToolbar(t,s)}
      <div class="content" style=${r}>${this.renderContent(t,s,i)}</div>
    </ha-card>`}renderContent(e,t,s){const i=this.hass;if(this.recError)return I`<div class="message">${this.recError}</div>`;if(!e)return I`<div class="message">${Fe(i,"loading")}</div>`;const r=[];if(e.log_error&&r.push(I`<div class="note">${Fe(i,"rec_log_error",{e:e.log_error})}</div>`),"planned"===this.tab)return I`${this.renderPlanned(e)}`;if("failed"===this.tab)return this.renderFailed(e);if(!e.configured)return I`<div class="message">${Fe(i,"rec_not_configured")}</div>`;if(e.error)return I`<div class="message">${Fe(i,"rec_server_error",{e:e.error})}</div>`;if(s)return I`${r}${this.renderFolder(s,e)}`;if(this.searching&&this.query.trim()){const t=e.items.filter(e=>function(e,t){const s=vt(t);return!s||[e.title,e.subtitle,e.description,e.channel_name,e.series_title].filter(Boolean).some(e=>vt(String(e)).includes(s))}(e,this.query));return t.sort((e,t)=>(t.start??0)-(e.start??0)),t.length?I`${r}<div class="list">${t.map(e=>this.renderRow(e,!0))}</div>`:I`<div class="message">${Fe(i,"no_results")}</div>`}if(!e.items.length)return I`${r}<div class="message">${Fe(i,"rec_empty")}</div>`;if("new"===this.tab){const t=e.items.filter(e=>!e.watched).sort((e,t)=>(t.start??0)-(e.start??0));return t.length?I`${r}<div class="list">${t.map(e=>this.renderRow(e,!0))}</div>`:I`<div class="message">${Fe(i,"rec_no_new")}</div>`}const n=t.filter(e=>"folder"===e.kind),o=t.filter(e=>"movie"===e.kind),a=t.filter(e=>"show"===e.kind),l=n.reduce((e,t)=>e+t.items.length,0);return I`${r}
    ${"movies"!==this.tab&&n.length?this.renderSection(Fe(i,"rec_series"),Fe(i,"rec_folders",{n:n.length,m:l}),n):G}
    ${"series"!==this.tab&&o.length?this.renderSection(Fe(i,"rec_movies"),Fe(i,"rec_count_movies",{n:o.length}),o):G}
    ${"series"!==this.tab&&a.length?this.renderSection(Fe(i,"rec_shows"),Fe(i,"rec_count_shows",{n:a.length}),a):G}`}renderToolbar(e,t){const s=this.hass,i=e?.items.filter(e=>!e.watched).length??0,r=e?.upcoming.length??0,n=e?.failed.length??0,o=[["all",Fe(s,"rec_all"),null],["series",Fe(s,"rec_series"),null],["movies",Fe(s,"rec_movies"),null],["new",Fe(s,"rec_new"),i||null]];!1!==this.config.show_scheduled&&e?.dvr&&o.push(["planned",Fe(s,"rec_planned"),r||null]),!1!==this.config.show_failed&&n&&o.push(["failed",Fe(s,"rec_failed"),n]);const a=!["planned","failed"].includes(this.tab),l=t.some(e=>"folder"===e.kind)||"title"===this.groupMode;return I`<div class="toolbar">
      ${this.searching?I`<div class="search">
            <input
              type="search"
              placeholder=${Fe(s,"search")}
              .value=${this.query}
              @input=${e=>this.query=e.target.value}
              @keydown=${e=>{"Escape"===e.key&&(e.stopPropagation(),this.searching=!1,this.query="")}}
              @blur=${e=>{e.target.value.trim()||(this.searching=!1)}}
            />
          </div>`:I`<div class="tabs">
            ${o.map(([e,t,s])=>I`<button
                class="chip ${"failed"===e?"bad":""}"
                aria-pressed=${this.tab===e?"true":"false"}
                @click=${()=>this.setTab(e)}
              >
                ${t}${null!=s?I`<span class="count">${s}</span>`:G}
              </button>`)}
          </div>`}
      ${a&&!this.searching&&e?.items.length&&l?I`<button
            class="chip group"
            title=${Fe(s,"rule"===this.groupMode?"rec_group_rule":"rec_group_title")}
            @click=${()=>this.setGroupMode("rule"===this.groupMode?"title":"rule")}
          >
            ${Oe(Pe,"icon small")}
            <span>${Fe(s,"rule"===this.groupMode?"e_group_rule":"e_group_title")}</span>
          </button>`:G}
      ${a?I`<button
            class="icon-btn"
            aria-label=${this.searching?Fe(s,"close"):Fe(s,"search")}
            title=${this.searching?Fe(s,"close"):Fe(s,"search")}
            aria-pressed=${this.searching?"true":"false"}
            @pointerdown=${()=>this.searchOpenOnPress=this.searching}
            @click=${()=>this.toggleSearch()}
          >
            ${Oe(this.searching?ye:Ne,"icon")}
          </button>`:G}
    </div>`}renderRunning(e){const t=this.hass,s=e.upcoming.filter(e=>"recording"===e.status);return s.length?s.map(s=>{const i=s.channel?this.channel(s.channel):void 0,r=Math.min(100,Math.max(0,(this.now-s.start)/Math.max(s.stop-s.start,1)*100));return I`<div class="running">
        <span class="rec-dot"></span>
        <div class="rmain">
          <div class="strong ellipsis">${Fe(t,"rec_recording_now",{t:s.title})}</div>
          <div class="muted small ellipsis">
            ${[i?.name??s.channel_name,`${Ge(t,s.start)} – ${Ge(t,s.stop)}`,Fe(t,"left",{d:Qe(t,s.stop-this.now)})].filter(Boolean).join(" · ")}
          </div>
          <div class="progress rec"><div style="width:${r}%"></div></div>
        </div>
        ${e.can_edit?I`<button
              class="chip"
              ?disabled=${!!this.busy}
              @click=${()=>{window.confirm(Fe(t,"rec_stop_confirm"))&&this.run(`stop:${s.uuid}`,()=>this.store().stopTimer(s.uuid))}}
            >
              ${Fe(t,"rec_stop")}
            </button>`:G}
      </div>`}):G}renderSection(e,t,s){return I`<div class="section">
        <span class="stitle">${e}</span><span class="muted">${t}</span>
      </div>
      <div class="grid">${s.map(e=>this.renderTile(e))}</div>`}renderTile(e){const t=this.hass,s=e.items[0],i=e.channel?this.channel(e.channel):void 0,r=i?.name??e.channelName,n="folder"===e.kind;let o;o=n?e.latest?Fe(t,"rec_last",{d:et(t,e.latest,this.now)}):"":[s.year?String(s.year):"",s.start?et(t,s.start,this.now):"",s.start&&s.stop?Qe(t,s.stop-s.start):""].filter(Boolean).join(" · ");const a=1===e.items.length?Fe(t,"rec_one_episode"):Fe(t,"rec_episodes",{n:e.items.length});return I`<button
      class="tile ${n?"folder":""}"
      @click=${()=>n?this.folder=e.key:this.open(s)}
    >
      <div class="thumb" style=${xt(e.image,e.title)}>
        ${r?I`<span class="tag ch">${r}</span>`:G}
        ${n?I`<span class="tag count">${a}</span>`:G}
        ${e.unseen?I`<span class="tag new">${n?Fe(t,"rec_n_new",{n:e.unseen}):Fe(t,"rec_new_badge")}</span>`:G}
      </div>
      <div class="tt ellipsis">${e.title}</div>
      <div class="tm muted ellipsis">${o}</div>
    </button>`}renderRow(e,t){const s=this.hass,i=$t(e.episode),r=t?e.title:e.subtitle||e.title,n=t?e.subtitle||e.description:e.watched?Fe(s,"rec_seen"):e.description;return I`<button class="row ${e.watched?"seen":""}" @click=${()=>this.open(e)}>
      <span class="state">${e.watched?Oe(Le,"icon small"):I`<span class="new-dot"></span>`}</span>
      <div class="rthumb" style=${xt(e.image,e.series_title||e.title)}></div>
      <div class="rmain">
        <div class="rt ellipsis">${i?I`<span class="ep">${i}</span>`:G}${r}</div>
        ${n?I`<div class="rd muted ellipsis">${n}</div>`:G}
      </div>
      <div class="rwhen muted">
        ${e.start?I`<div>${et(s,e.start,this.now)} ${Ge(s,e.start)}</div>`:G}
        ${e.start&&e.stop?I`<div>${Qe(s,e.stop-e.start)}</div>`:G}
      </div>
    </button>`}renderFolderBar(e){return I`<div class="toolbar">
      <button class="crumb" @click=${()=>this.folder=void 0}>
        ${Oe(ze,"icon")}<span>${Fe(this.hass,"rec_back")}</span>
        <span class="muted ellipsis">/ ${e.title}</span>
      </button>
    </div>`}renderFolder(e,t){const s=this.hass,i=e.series?t.series.find(t=>t.id===e.series):void 0,r=e.series?t.upcoming.filter(t=>t.series===e.series):[],n=e.channel?this.channel(e.channel):void 0,o=[1===e.items.length?Fe(s,"rec_one_episode"):Fe(s,"rec_episodes",{n:e.items.length}),e.unseen?Fe(s,"rec_n_new",{n:e.unseen}):"",n?.name??e.channelName??""].filter(Boolean);return I`<div class="fhead">
        <div class="fthumb" style=${xt(e.image,e.title)}></div>
        <div class="finfo">
          <div class="ftitle">${e.title}</div>
          <div class="muted">${o.join(" · ")}</div>
          ${i?I`<div class="rule">${this.ruleSummary(i)}</div>`:G}
          <div class="factions">
            ${e.unseen?I`<button
                  class="chip"
                  ?disabled=${!!this.busy}
                  @click=${()=>this.run("seen",()=>this.store().setWatched(e.items.map(e=>e.id),!0))}
                >
                  ${Fe(s,"rec_mark_all")}
                </button>`:G}
            ${i?.rule&&t.can_edit?I`<button
                  class="chip"
                  ?disabled=${!!this.busy}
                  @click=${()=>this.stopSeries(i)}
                >
                  ${Fe(s,"rec_stop_series")}
                </button>`:G}
          </div>
        </div>
      </div>
      ${r.length?I`<div class="next">
            ${Oe(Re,"icon small")}
            <span class="ellipsis"
              >${Fe(s,"rec_next",{d:`${et(s,r[0].start,this.now)} ${Ge(s,r[0].start)}`})}${r[0].subtitle?` · ${r[0].subtitle}`:""}</span
            >
            ${r.length>1?I`<span class="muted more">${Fe(s,"rec_more_planned",{n:r.length-1})}</span>`:G}
          </div>`:G}
      <div class="list">${e.items.map(e=>this.renderRow(e,!1))}</div>`}ruleSummary(e){const t=this.hass,s=e.channel?this.channel(e.channel)?.name??e.channel:Fe(t,"rec_all_channels"),i=[Fe(t,"rec_series_active"),s];return e.dedup&&i.push(`${Fe(t,"dedup")}: ${Fe(t,`dedup_${e.dedup}`)}`),i.join(" · ")}stopSeries(e){e.rule&&window.confirm(Fe(this.hass,"rec_stop_series_confirm",{t:e.title}))&&this.run(`rule:${e.rule}`,()=>this.store().removeRule(e.rule))}renderPlanned(e){const t=this.hass,s=new Map;for(const i of e.upcoming){const e=Xe(t,i.start);s.set(e,[...s.get(e)??[],i])}return I`${e.upcoming.length?[...s.entries()].map(([e,s])=>I`<div class="section">
                <span class="stitle">${et(t,e+43200,this.now)}</span>
              </div>
              <div class="list">${s.map(e=>this.renderPlannedRow(e))}</div>`):I`<div class="message">${e.dvr_error??Fe(t,"rec_nothing_planned")}</div>`}
      ${e.series.length?I`<div class="section">
              <span class="stitle">${Fe(t,"rec_series_rules")}</span>
              <span class="muted">${e.series.length}</span>
            </div>
            <div class="list">${e.series.map(t=>this.renderSeriesRule(t,e))}</div>`:G}`}renderPlannedRow(e){const t=this.hass,s=e.channel?this.channel(e.channel):void 0,i=!!e.programme_id;return I`<button
      class="row planned"
      ?disabled=${!i}
      @click=${()=>{e.programme_id&&this.hass&&at(this.hass,{id:e.programme_id,s:e.start,e:e.stop,t:e.title,st:e.subtitle??void 0},s)}}
    >
      <span class="time">${Ge(t,e.start)}</span>
      ${Ve(s??(e.channel_name?{name:e.channel_name,logo:null}:void 0))}
      <div class="rmain">
        <div class="rt ellipsis">
          ${"recording"===e.status?I`<span class="rec-dot"></span> `:G}${e.title}
          ${e.series?Oe(be,"flag series"):G}
        </div>
        ${e.subtitle?I`<div class="rd muted ellipsis">${e.subtitle}</div>`:G}
      </div>
      <div class="rwhen muted">${Qe(t,e.stop-e.start)}</div>
    </button>`}renderSeriesRule(e,t){const s=this.hass,i=t.upcoming.find(t=>t.series===e.id),r=e.channel?this.channel(e.channel)?.name??e.channel:Fe(s,"rec_all_channels"),n=t.can_edit&&!!e.rule,o=[r];return i&&o.push(Fe(s,"rec_next",{d:`${et(s,i.start,this.now)} ${Ge(s,i.start)}`})),e.rule?e.error&&o.push(Fe(s,"rec_not_on_recorder")):o.push(Fe(s,"rec_external_rule")),I`<div class="row rule-row">
      <span class="state">${Oe(be,"flag series")}</span>
      <div class="rmain">
        <div class="rt ellipsis">${e.title}</div>
        <div class="rd muted ellipsis">${o.join(" · ")}</div>
      </div>
      ${n&&e.dedup?I`<select
            .value=${e.dedup}
            title=${Fe(s,"dedup")}
            ?disabled=${!!this.busy}
            @change=${t=>this.run(`dedup:${e.rule}`,()=>this.store().setDedup(e.rule,t.target.value))}
          >
            ${At.map(t=>I`<option value=${t} ?selected=${t===e.dedup}>${Fe(s,`dedup_${t}`)}</option>`)}
          </select>`:e.dedup?I`<span class="muted small">${Fe(s,`dedup_${e.dedup}`)}</span>`:G}
      ${n?I`<button
            class="icon-btn"
            title=${Fe(s,"rec_stop_series")}
            aria-label=${Fe(s,"rec_stop_series")}
            ?disabled=${!!this.busy}
            @click=${()=>this.stopSeries(e)}
          >
            ${Oe(ye,"icon")}
          </button>`:G}
    </div>`}renderFailed(e){const t=this.hass;return e.failed.length?I`<div class="list">
      ${e.failed.map(e=>{const s=e.channel?this.channel(e.channel):void 0;return I`<div class="row failed">
          <span class="state">${Oe(He,"icon small")}</span>
          <div class="rmain">
            <div class="rt ellipsis">${e.title}${e.subtitle?` · ${e.subtitle}`:""}</div>
            <div class="rd ellipsis">${e.status??Fe(t,"error")}</div>
          </div>
          <div class="rwhen muted">
            <div>${et(t,e.start,this.now)} ${Ge(t,e.start)}</div>
            <div>${s?.name??e.channel_name??""}</div>
          </div>
        </div>`})}
    </div>`:I`<div class="message">${Fe(t,"rec_no_failed")}</div>`}};Et.styles=[Be,a`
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
      .toolbar {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 2px 16px 8px;
        min-height: 34px;
      }
      .tabs {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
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
      }
    `],e([ve()],Et.prototype,"rec",void 0),e([ve()],Et.prototype,"recError",void 0),e([ve()],Et.prototype,"tab",void 0),e([ve()],Et.prototype,"folder",void 0),e([ve()],Et.prototype,"searching",void 0),e([ve()],Et.prototype,"query",void 0),e([ve()],Et.prototype,"groupMode",void 0),e([ve()],Et.prototype,"busy",void 0),e([fe(".search input")],Et.prototype,"searchInput",void 0),Et=e([pe("tv-planner-recordings-card")],Et),window.customCards=window.customCards||[],window.customCards.push({type:"tv-planner-now-card",name:"TV Planner: On now",description:"What is on now on your channels, or only your favorites and live Twitch streamers.",preview:!1},{type:"tv-planner-next-card",name:"TV Planner: Up next",description:"What comes next, at 20:15 or at any other time.",preview:!1},{type:"tv-planner-epg-card",name:"TV Planner: Guide",description:"Programme guide grid with a line for the current time.",preview:!1},{type:"tv-planner-recordings-card",name:"TV Planner: Recordings",description:"Finished recordings in series folders, scheduled recordings and series rules; plays on DLNA players.",preview:!1}),console.info("%c TV PLANNER %c cards loaded","background:#03a9f4;color:#fff;border-radius:3px;padding:1px 4px","");let Lt=class extends de{constructor(){super(...arguments),this.config={},this.allChannels=[],this.ready=!1,this.label=e=>Fe(this.hass,{title:"e_title",mode:"e_mode",max_items:"e_max_items",show_progress:"e_show_progress",show_next:"e_show_next",hours_ahead:"e_hours_ahead",media_player:"e_media_player",tap_action:"e_tap_action",twitch_show:"e_twitch",twitch_entities:"e_twitch_entities",twitch_todo:"e_twitch_todo",twitch_sort:"e_twitch_sort",twitch_max:"e_twitch_max",times:"e_times",hour_width:"e_hour_width",row_height:"e_row_height",height:"e_height",show_preview:"e_show_preview",days:"e_days",players:"e_players",group_by:"e_group_by",show_scheduled:"e_show_scheduled",show_failed:"e_show_failed"}[e.name]??e.name)}setConfig(e){this.config=e}connectedCallback(){super.connectedCallback(),(customElements.get("ha-form")&&customElements.get("ha-entity-picker")?Promise.resolve():(Ct??=(async()=>{const e=await(window.loadCardHelpers?.());if(!e)return;const t=await e.createCardElement({type:"entities",entities:[]});await(t?.constructor?.getConfigElement?.())})(),Ct)).then(()=>this.ready=!0)}updated(){this.hass&&!this.allChannels.length&&it.get(this.hass).info().then(e=>this.allChannels=e.channels).catch(()=>{})}get kind(){const e=String(this.config.type??"");return e.includes("recordings")?"recordings":e.includes("next")?"next":e.includes("epg")?"epg":"now"}schema(){const e=this.hass,t=e=>({select:{mode:"dropdown",options:e.map(([e,t])=>({value:e,label:t}))}}),s=[{name:"title",selector:{text:{}}},{name:"media_player",selector:{entity:{domain:"media_player"}}},{name:"tap_action",selector:t([["details",Fe(e,"e_tap_details")],["switch",Fe(e,"e_tap_switch")],["none",Fe(e,"e_tap_none")]])}];if("now"===this.kind){const i="for_you"===this.config.mode,r=[{name:"mode",selector:t([["channels",Fe(e,"e_mode_channels")],["for_you",Fe(e,"e_mode_for_you")]])},...s,{name:"max_items",selector:{number:{min:1,max:50,mode:"box"}}},{name:"show_progress",selector:{boolean:{}}},{name:"show_next",selector:{boolean:{}}}];return i&&(r.push({name:"hours_ahead",selector:{number:{min:1,max:48,mode:"box"}}},{name:"twitch_show",selector:{boolean:{}}}),this.config.twitch?.show&&r.push({name:"twitch_entities",selector:{entity:{multiple:!0,filter:{integration:"twitch",domain:"sensor"}}}},{name:"twitch_todo",selector:{entity:{domain:"todo"}}},{name:"twitch_sort",selector:t([["list",Fe(e,"e_sort_list")],["viewers",Fe(e,"e_sort_viewers")],["started",Fe(e,"e_sort_started")],["name",Fe(e,"e_sort_name")]])},{name:"twitch_max",selector:{number:{min:0,max:50,mode:"box"}}})),r}return"recordings"===this.kind?[{name:"title",selector:{text:{}}},{name:"players",selector:{entity:{multiple:!0,filter:{domain:"media_player"}}}},{name:"group_by",selector:t([["rule",Fe(e,"e_group_rule")],["title",Fe(e,"e_group_title")]])},{name:"show_scheduled",selector:{boolean:{}}},{name:"show_failed",selector:{boolean:{}}},{name:"height",selector:{number:{min:0,max:2e3,step:10,mode:"box"}}}]:"next"===this.kind?[...s,{name:"times",selector:{text:{}}},{name:"max_items",selector:{number:{min:1,max:50,mode:"box"}}}]:[...s,{name:"show_preview",selector:{boolean:{}}},{name:"days",selector:{number:{min:1,max:14,mode:"box"}}},{name:"hour_width",selector:{number:{min:120,max:600,step:10,mode:"box"}}},{name:"row_height",selector:{number:{min:40,max:100,mode:"box"}}},{name:"height",selector:{number:{min:0,max:2e3,step:10,mode:"box"}}}]}formData(){const e=this.config;return{...e,mode:e.mode??"channels",tap_action:e.tap_action??"details",show_progress:e.show_progress??!0,show_next:e.show_next??!0,show_preview:e.show_preview??!0,show_scheduled:e.show_scheduled??!0,show_failed:e.show_failed??!0,group_by:e.group_by??"rule",players:e.players??[],times:(e.times??["next","20:15","22:00"]).join(", "),twitch_show:e.twitch?.show??!1,twitch_entities:e.twitch?.entities??[],twitch_todo:e.twitch?.todo??"",twitch_sort:e.twitch?.sort??"list",twitch_max:e.twitch?.max??0}}changed(e){const t=e.detail.value,s={type:this.config.type};this.config.channels?.length&&(s.channels=this.config.channels);for(const[e,i]of Object.entries(t))e.startsWith("twitch_")||"type"===e||"channels"===e||"twitch"===e||""!==i&&null!=i&&(Array.isArray(i)&&!i.length||("times"!==e?s[e]=i:s.times=String(i).split(/[,\s]+/).map(e=>e.trim()).filter(Boolean)));if("now"===this.kind&&"for_you"===t.mode){const e={show:!!t.twitch_show};t.twitch_entities?.length&&(e.entities=t.twitch_entities),t.twitch_todo&&(e.todo=t.twitch_todo),t.twitch_sort&&"list"!==t.twitch_sort&&(e.sort=t.twitch_sort),t.twitch_max&&(e.max=Number(t.twitch_max)),s.twitch=e}this.fire(s)}fire(e){this.config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}setChannels(e){const t={...this.config};e.length?t.channels=e:delete t.channels,this.fire(t)}move(e,t){const s=[...this.config.channels??[]],i=e+t;i<0||i>=s.length||([s[e],s[i]]=[s[i],s[e]],this.setChannels(s))}render(){if(!this.hass)return G;const e=this.config.channels??[],t=new Map(this.allChannels.map(e=>[e.key,e])),s=this.allChannels.filter(t=>!e.includes(t.key));return I`
      ${this.ready?I`<ha-form
            .hass=${this.hass}
            .data=${this.formData()}
            .schema=${this.schema()}
            .computeLabel=${this.label}
            @value-changed=${this.changed}
          ></ha-form>`:G}
      ${"recordings"===this.kind?G:this.renderChannels(e,t,s)}
    `}renderChannels(e,t,s){return this.hass?I`
      <div class="channels">
        <div class="label">${Fe(this.hass,"e_channels")}</div>
        ${e.map((s,i)=>I`<div class="sel">
            <span class="name">${t.get(s)?.name??s}</span>
            <button @click=${()=>this.move(i,-1)} ?disabled=${0===i}>${Oe(Se,"i")}</button>
            <button @click=${()=>this.move(i,1)} ?disabled=${i===e.length-1}>
              ${Oe(Ce,"i")}
            </button>
            <button @click=${()=>this.setChannels(e.filter(e=>e!==s))}>${Oe(ye,"i")}</button>
          </div>`)}
        <div class="pool">
          ${s.map(t=>I`<button class="add" @click=${()=>this.setChannels([...e,t.key])}>+ ${t.name}</button>`)}
        </div>
        ${e.length?I`<button class="link" @click=${()=>this.setChannels([])}>${Fe(this.hass,"e_all")}</button>`:G}
      </div>
    `:G}};Lt.styles=a`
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
  `,e([ge({attribute:!1})],Lt.prototype,"hass",void 0),e([ve()],Lt.prototype,"config",void 0),e([ve()],Lt.prototype,"allChannels",void 0),e([ve()],Lt.prototype,"ready",void 0),Lt=e([pe("tv-planner-card-editor")],Lt);var Mt=Object.freeze({__proto__:null,get TvPlannerCardEditor(){return Lt}});
