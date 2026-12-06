function t(t,e,i,s){var r,n=arguments.length,o=n<3?e:null===s?s=Object.getOwnPropertyDescriptor(e,i):s;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)o=Reflect.decorate(t,e,i,s);else for(var a=t.length-1;a>=0;a--)(r=t[a])&&(o=(n<3?r(o):n>3?r(e,i,o):r(e,i))||o);return n>3&&o&&Object.defineProperty(e,i,o),o}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,i=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),r=new WeakMap;let n=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(i&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=r.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&r.set(e,t))}return t}toString(){return this.cssText}};const o=t=>new n("string"==typeof t?t:t+"",void 0,s),a=(t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,s)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[s+1],t[0]);return new n(i,t,s)},l=i?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return o(e)})(t):t,{is:c,defineProperty:h,getOwnPropertyDescriptor:d,getOwnPropertyNames:p,getOwnPropertySymbols:u,getPrototypeOf:m}=Object,g=globalThis,f=g.trustedTypes,v=f?f.emptyScript:"",w=g.reactiveElementPolyfillSupport,_=(t,e)=>t,b={toAttribute(t,e){switch(e){case Boolean:t=t?v:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},x=(t,e)=>!c(t,e),y={attribute:!0,type:String,converter:b,reflect:!1,useDefault:!1,hasChanged:x};Symbol.metadata??=Symbol("metadata"),g.litPropertyMetadata??=new WeakMap;let $=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=y){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),s=this.getPropertyDescriptor(t,i,e);void 0!==s&&h(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){const{get:s,set:r}=d(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:s,set(e){const n=s?.call(this);r?.call(this,e),this.requestUpdate(t,n,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??y}static _$Ei(){if(this.hasOwnProperty(_("elementProperties")))return;const t=m(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(_("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(_("properties"))){const t=this.properties,e=[...p(t),...u(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);void 0!==i&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(l(t))}else void 0!==t&&e.push(l(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,s)=>{if(i)t.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of s){const s=document.createElement("style"),r=e.litNonce;void 0!==r&&s.setAttribute("nonce",r),s.textContent=i.cssText,t.appendChild(s)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(void 0!==s&&!0===i.reflect){const r=(void 0!==i.converter?.toAttribute?i.converter:b).toAttribute(e,i.type);this._$Em=t,null==r?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){const i=this.constructor,s=i._$Eh.get(t);if(void 0!==s&&this._$Em!==s){const t=i.getPropertyOptions(s),r="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:b;this._$Em=s;const n=r.fromAttribute(e,t.type);this[s]=n??this._$Ej?.get(s)??n,this._$Em=null}}requestUpdate(t,e,i,s=!1,r){if(void 0!==t){const n=this.constructor;if(!1===s&&(r=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??x)(r,e)||i.useDefault&&i.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:r},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),!0!==r||void 0!==n)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===s&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,s=this[e];!0!==t||this._$AL.has(e)||void 0===s||this.C(e,void 0,i,s)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[_("elementProperties")]=new Map,$[_("finalized")]=new Map,w?.({ReactiveElement:$}),(g.reactiveElementVersions??=[]).push("2.1.2");const k=globalThis,A=t=>t,S=k.trustedTypes,C=S?S.createPolicy("lit-html",{createHTML:t=>t}):void 0,E="$lit$",P=`lit$${Math.random().toFixed(9).slice(2)}$`,T="?"+P,M=`<${T}>`,L=document,H=()=>L.createComment(""),z=t=>null===t||"object"!=typeof t&&"function"!=typeof t,O=Array.isArray,N="[ \t\n\f\r]",R=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,U=/-->/g,D=/>/g,V=RegExp(`>|${N}(?:([^\\s"'>=/]+)(${N}*=${N}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),j=/'/g,W=/"/g,F=/^(?:script|style|textarea|title)$/i,I=t=>(e,...i)=>({_$litType$:t,strings:e,values:i}),B=I(1),Z=I(2),q=Symbol.for("lit-noChange"),G=Symbol.for("lit-nothing"),J=new WeakMap,K=L.createTreeWalker(L,129);function X(t,e){if(!O(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==C?C.createHTML(e):e}const Y=(t,e)=>{const i=t.length-1,s=[];let r,n=2===e?"<svg>":3===e?"<math>":"",o=R;for(let e=0;e<i;e++){const i=t[e];let a,l,c=-1,h=0;for(;h<i.length&&(o.lastIndex=h,l=o.exec(i),null!==l);)h=o.lastIndex,o===R?"!--"===l[1]?o=U:void 0!==l[1]?o=D:void 0!==l[2]?(F.test(l[2])&&(r=RegExp("</"+l[2],"g")),o=V):void 0!==l[3]&&(o=V):o===V?">"===l[0]?(o=r??R,c=-1):void 0===l[1]?c=-2:(c=o.lastIndex-l[2].length,a=l[1],o=void 0===l[3]?V:'"'===l[3]?W:j):o===W||o===j?o=V:o===U||o===D?o=R:(o=V,r=void 0);const d=o===V&&t[e+1].startsWith("/>")?" ":"";n+=o===R?i+M:c>=0?(s.push(a),i.slice(0,c)+E+i.slice(c)+P+d):i+P+(-2===c?e:d)}return[X(t,n+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),s]};class Q{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let r=0,n=0;const o=t.length-1,a=this.parts,[l,c]=Y(t,e);if(this.el=Q.createElement(l,i),K.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(s=K.nextNode())&&a.length<o;){if(1===s.nodeType){if(s.hasAttributes())for(const t of s.getAttributeNames())if(t.endsWith(E)){const e=c[n++],i=s.getAttribute(t).split(P),o=/([.?@])?(.*)/.exec(e);a.push({type:1,index:r,name:o[2],strings:i,ctor:"."===o[1]?rt:"?"===o[1]?nt:"@"===o[1]?ot:st}),s.removeAttribute(t)}else t.startsWith(P)&&(a.push({type:6,index:r}),s.removeAttribute(t));if(F.test(s.tagName)){const t=s.textContent.split(P),e=t.length-1;if(e>0){s.textContent=S?S.emptyScript:"";for(let i=0;i<e;i++)s.append(t[i],H()),K.nextNode(),a.push({type:2,index:++r});s.append(t[e],H())}}}else if(8===s.nodeType)if(s.data===T)a.push({type:2,index:r});else{let t=-1;for(;-1!==(t=s.data.indexOf(P,t+1));)a.push({type:7,index:r}),t+=P.length-1}r++}}static createElement(t,e){const i=L.createElement("template");return i.innerHTML=t,i}}function tt(t,e,i=t,s){if(e===q)return e;let r=void 0!==s?i._$Co?.[s]:i._$Cl;const n=z(e)?void 0:e._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),void 0===n?r=void 0:(r=new n(t),r._$AT(t,i,s)),void 0!==s?(i._$Co??=[])[s]=r:i._$Cl=r),void 0!==r&&(e=tt(t,r._$AS(t,e.values),r,s)),e}class et{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??L).importNode(e,!0);K.currentNode=s;let r=K.nextNode(),n=0,o=0,a=i[0];for(;void 0!==a;){if(n===a.index){let e;2===a.type?e=new it(r,r.nextSibling,this,t):1===a.type?e=new a.ctor(r,a.name,a.strings,this,t):6===a.type&&(e=new at(r,this,t)),this._$AV.push(e),a=i[++o]}n!==a?.index&&(r=K.nextNode(),n++)}return K.currentNode=L,s}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}}class it{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=G,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=tt(this,t,e),z(t)?t===G||null==t||""===t?(this._$AH!==G&&this._$AR(),this._$AH=G):t!==this._$AH&&t!==q&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>O(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==G&&z(this._$AH)?this._$AA.nextSibling.data=t:this.T(L.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,s="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=Q.createElement(X(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{const t=new et(s,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=J.get(t.strings);return void 0===e&&J.set(t.strings,e=new Q(t)),e}k(t){O(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,s=0;for(const r of t)s===e.length?e.push(i=new it(this.O(H()),this.O(H()),this,this.options)):i=e[s],i._$AI(r),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=A(t).nextSibling;A(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class st{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,r){this.type=1,this._$AH=G,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=G}_$AI(t,e=this,i,s){const r=this.strings;let n=!1;if(void 0===r)t=tt(this,t,e,0),n=!z(t)||t!==this._$AH&&t!==q,n&&(this._$AH=t);else{const s=t;let o,a;for(t=r[0],o=0;o<r.length-1;o++)a=tt(this,s[i+o],e,o),a===q&&(a=this._$AH[o]),n||=!z(a)||a!==this._$AH[o],a===G?t=G:t!==G&&(t+=(a??"")+r[o+1]),this._$AH[o]=a}n&&!s&&this.j(t)}j(t){t===G?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class rt extends st{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===G?void 0:t}}class nt extends st{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==G)}}class ot extends st{constructor(t,e,i,s,r){super(t,e,i,s,r),this.type=5}_$AI(t,e=this){if((t=tt(this,t,e,0)??G)===q)return;const i=this._$AH,s=t===G&&i!==G||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==G&&(i===G||s);s&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class at{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){tt(this,t)}}const lt=k.litHtmlPolyfillSupport;lt?.(Q,it),(k.litHtmlVersions??=[]).push("3.3.3");const ct=globalThis;class ht extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,i)=>{const s=i?.renderBefore??e;let r=s._$litPart$;if(void 0===r){const t=i?.renderBefore??null;s._$litPart$=r=new it(e.insertBefore(H(),t),t,void 0,i??{})}return r._$AI(t),r})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return q}}ht._$litElement$=!0,ht.finalized=!0,ct.litElementHydrateSupport?.({LitElement:ht});const dt=ct.litElementPolyfillSupport;dt?.({LitElement:ht}),(ct.litElementVersions??=[]).push("4.2.2");const pt=t=>(e,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},ut={attribute:!0,type:String,converter:b,reflect:!1,hasChanged:x},mt=(t=ut,e,i)=>{const{kind:s,metadata:r}=i;let n=globalThis.litPropertyMetadata.get(r);if(void 0===n&&globalThis.litPropertyMetadata.set(r,n=new Map),"setter"===s&&((t=Object.create(t)).wrapped=!0),n.set(i.name,t),"accessor"===s){const{name:s}=i;return{set(i){const r=e.get.call(this);e.set.call(this,i),this.requestUpdate(s,r,t,!0,i)},init(e){return void 0!==e&&this.C(s,void 0,t,e),e}}}if("setter"===s){const{name:s}=i;return function(i){const r=this[s];e.call(this,i),this.requestUpdate(s,r,t,!0,i)}}throw Error("Unsupported decorator location: "+s)};function gt(t){return(e,i)=>"object"==typeof i?mt(t,e,i):((t,e,i)=>{const s=e.hasOwnProperty(i);return e.constructor.createProperty(i,t),s?Object.getOwnPropertyDescriptor(e,i):void 0})(t,e,i)}function ft(t){return gt({...t,state:!0,attribute:!1})}function vt(t,e){return(e,i,s)=>((t,e,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&"object"!=typeof e&&Object.defineProperty(t,e,i),i))(e,i,{get(){return(e=>e.renderRoot?.querySelector(t)??null)(this)}})}const wt="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z",_t="M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7Z",bt="M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",xt="M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21",yt="M21,17H3V5H21M21,3H3A2,2 0 0,0 1,5V17A2,2 0 0,0 3,19H8V21H16V19H21A2,2 0 0,0 23,17V5A2,2 0 0,0 21,3Z",$t="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",kt="M11.64 5.93H13.07V10.21H11.64M15.57 5.93H17V10.21H15.57M7 2L3.43 5.57V18.43H7.71V22L11.29 18.43H14.14L20.57 12V2M19.14 11.29L16.29 14.14H13.43L10.93 16.64V14.14H7.71V3.43H19.14Z",At="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",St="M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z",Ct="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",Et="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";function Pt(t,e="flag"){return B`<svg class=${e} viewBox="0 0 24 24" aria-hidden="true">
    ${Z`<path fill="currentColor" d=${t}></path>`}
  </svg>`}function Tt(t){return t.length<=8?t:t.replace(/\s+(HD|SD|UHD)$/i,"").slice(0,10)}function Mt(t){return t?t.logo?B`<div class="badge" title=${t.name}>
      <img
        src=${t.logo}
        alt=${t.name}
        loading="lazy"
        referrerpolicy="no-referrer"
        @error=${e=>{const i=e.target.parentElement;i&&(i.textContent=Tt(t.name))}}
      />
    </div>`:B`<div class="badge" title=${t.name}>${Tt(t.name)}</div>`:B`<div class="badge"></div>`}function Lt(t){if(!t)return G;const e=[];return"recording"===t.rec?e.push(B`<span class="rec-dot" title="REC"></span>`):("scheduled"===t.rec||t.once)&&e.push(B`<span class="rec-dot scheduled"></span>`),t.series&&!t.rec&&e.push(Pt(bt,"flag series")),t.fav&&e.push(Pt(wt,"flag fav")),t.rem&&e.push(Pt(xt,"flag rem")),e.length?B`<span class="flags">${e}</span>`:G}const Ht={now_title:"Läuft gerade",for_you_title:"Läuft gerade für dich",next_title:"Als Nächstes",epg_title:"TV-Programm",after:"Danach",then:"Danach",left:"noch {d}",starts_in:"in {d}",since:"seit {t}",live_since:"live seit {t} · {d}",viewers:"{n} Zuschauer",min:"{n} Min.",hours:"{h} Std.",hours_min:"{h} Std. {m} Min.",today:"Heute",tomorrow:"Morgen",yesterday:"Gestern",now:"Jetzt",favorite:"Favorit",series:"Serie aufnehmen",record:"Aufnehmen",remind:"Erinnern",recording:"Aufnahme läuft",scheduled:"Aufnahme geplant",cancel_timer:"Aufnahme löschen",dedup:"Wiederholungen erkennen",dedup_subtitle:"am Episodentitel",dedup_description:"an der Beschreibung",dedup_episode:"an Staffel und Folge",dedup_off:"aus – jede Ausstrahlung aufnehmen",switch_on_tv:"Am TV einschalten",close:"Schließen",nothing_now:"Gerade läuft keine deiner Favoriten.",upcoming_favorites:"Später für dich",running_favorites:"Jetzt für dich",twitch_live:"Live auf Twitch",no_data:"Keine Programmdaten",not_loaded:"TV Planner ist nicht eingerichtet.",read_only:"Nur Administratoren können das ändern.",error:"Fehler",loading:"Lade …",search:"Suchen",no_results:"Nichts gefunden",episode:"Folge",e_title:"Titel",e_mode:"Anzeige",e_mode_channels:"Alle Sender",e_mode_for_you:"Für dich (Favoriten + Twitch)",e_channels:"Sender (leer = alle, Reihenfolge per Pfeilen)",e_max_items:"Max. Einträge",e_show_progress:"Fortschritt anzeigen",e_show_next:"Nächste Sendung anzeigen",e_hours_ahead:"Favoriten der nächsten Stunden",e_media_player:"Fernseher (zum Umschalten)",e_tap_action:"Antippen",e_tap_details:"Details öffnen",e_tap_switch:"Am TV einschalten",e_tap_none:"Nichts",e_twitch:"Twitch-Streamer einbeziehen",e_twitch_entities:"Twitch-Sensoren (Reihenfolge = Liste)",e_twitch_todo:"… oder Reihenfolge aus Aufgabenliste",e_twitch_sort:"Sortierung",e_sort_list:"Wie in der Liste",e_sort_viewers:"Zuschauer",e_sort_started:"Live seit",e_sort_name:"Name",e_twitch_max:"Nur die ersten X Streamer",e_times:"Zeitpunkte (next, HH:MM)",e_hour_width:"Breite pro Stunde (px)",e_row_height:"Zeilenhöhe (px)",e_height:"Höhe (px, 0 = automatisch)",e_show_preview:"Vorschau oben anzeigen",e_days:"Tage",e_all:"Alle",e_none:"Keine"},zt={now_title:"On now",for_you_title:"On now for you",next_title:"Up next",epg_title:"TV guide",after:"Next",then:"Then",left:"{d} left",starts_in:"in {d}",since:"since {t}",live_since:"live since {t} · {d}",viewers:"{n} viewers",min:"{n} min",hours:"{h} h",hours_min:"{h} h {m} min",today:"Today",tomorrow:"Tomorrow",yesterday:"Yesterday",now:"Now",favorite:"Favorite",series:"Record series",record:"Record",remind:"Remind me",recording:"Recording",scheduled:"Recording scheduled",cancel_timer:"Delete recording",dedup:"Detect repeats",dedup_subtitle:"by episode title",dedup_description:"by description",dedup_episode:"by season and episode",dedup_off:"off – record every airing",switch_on_tv:"Switch on TV",close:"Close",nothing_now:"None of your favorites is on right now.",upcoming_favorites:"Later for you",running_favorites:"On now for you",twitch_live:"Live on Twitch",no_data:"No programme data",not_loaded:"TV Planner is not set up.",read_only:"Only administrators can change this.",error:"Error",loading:"Loading …",search:"Search",no_results:"Nothing found",episode:"Episode",e_title:"Title",e_mode:"Show",e_mode_channels:"All channels",e_mode_for_you:"For you (favorites + Twitch)",e_channels:"Channels (empty = all, order with the arrows)",e_max_items:"Max. items",e_show_progress:"Show progress",e_show_next:"Show next programme",e_hours_ahead:"Favorites of the next hours",e_media_player:"TV (to switch channels)",e_tap_action:"Tap",e_tap_details:"Open details",e_tap_switch:"Switch on TV",e_tap_none:"Nothing",e_twitch:"Include Twitch streamers",e_twitch_entities:"Twitch sensors (order = list)",e_twitch_todo:"… or order from a to-do list",e_twitch_sort:"Sort by",e_sort_list:"List order",e_sort_viewers:"Viewers",e_sort_started:"Live since",e_sort_name:"Name",e_twitch_max:"Only the first X streamers",e_times:"Times (next, HH:MM)",e_hour_width:"Width per hour (px)",e_row_height:"Row height (px)",e_height:"Height (px, 0 = automatic)",e_show_preview:"Show preview on top",e_days:"Days",e_all:"All",e_none:"None"};function Ot(t,e,i={}){let s=("de"===(t?.locale?.language||t?.language||"en").slice(0,2)?Ht:zt)[e]??zt[e]??e;for(const[t,e]of Object.entries(i))s=s.replace(`{${t}}`,String(e));return s}const Nt=a`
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
`,Rt=new Map;function Ut(t){return t.locale?.language||t.language||"en"}function Dt(t,e){const i=function(t){if("server"===t.locale?.time_zone)return t.config.time_zone}(t),s="12"===t.locale?.time_format||"24"!==t.locale?.time_format&&void 0,r=`${Ut(t)}|${i}|${s}|${JSON.stringify(e)}`;let n=Rt.get(r);return n||(n=new Intl.DateTimeFormat(Ut(t),{...e,timeZone:i,hour12:s}),Rt.set(r,n)),n}function Vt(t,e){return Dt(t,{hour:"2-digit",minute:"2-digit"}).format(1e3*e)}function jt(t,e){const i=Dt(t,{year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric",hourCycle:"h23"}),s={};for(const t of i.formatToParts(1e3*e))"literal"!==t.type&&(s[t.type]=Number(t.value));return 24===s.hour&&(s.hour=0),s}function Wt(t,e){const i=jt(t,e);return Date.UTC(i.year,i.month-1,i.day,i.hour,i.minute,i.second)/1e3-Math.floor(e)}function Ft(t,e,i=0){const s=jt(t,e),r=Date.UTC(s.year,s.month-1,s.day+i)/1e3;let n=r-Wt(t,r);return n=r-Wt(t,n),n}function It(t,e,i){const[s,r]=i.split(":").map(t=>Number(t)),n=jt(t,e),o=Date.UTC(n.year,n.month-1,n.day,s||0,r||0)/1e3;let a=o-Wt(t,o);return a=o-Wt(t,a),a}function Bt(t,e){const i=Math.max(0,Math.round(e/60));if(i<60)return Ot(t,"min",{n:i});const s=Math.floor(i/60),r=i%60;return r?Ot(t,"hours_min",{h:s,m:r}):Ot(t,"hours",{h:s})}function Zt(t,e,i){const s=Ft(t,i),r=Ft(t,e),n=Math.round((r-s)/86400);return 0===n?Ot(t,"today"):1===n?Ot(t,"tomorrow"):-1===n?Ot(t,"yesterday"):function(t,e){return Dt(t,{weekday:"short",day:"numeric",month:"numeric"}).format(1e3*e)}(t,e)}function qt(){return Math.floor(Date.now()/1e3)}const Gt=new WeakMap;class Jt{static get(t){let e=Gt.get(t.connection);return e||(e=new Jt(t),Gt.set(t.connection,e)),e.hass=t,e}constructor(t){this.cache=new Map,this.listeners=new Set,this.version=0,this.hass=t}listen(t){return this.listeners.add(t),this.ensureSubscription(),()=>{this.listeners.delete(t)}}ensureSubscription(){this.unsubscribe||(this.unsubscribe=this.hass.connection.subscribeMessage(t=>this.changed(t.what),{type:"tv_planner/subscribe"}),this.unsubscribe.catch(()=>{this.unsubscribe=void 0,setTimeout(()=>{this.listeners.size&&this.ensureSubscription()},3e4)}))}changed(t){this.cache.clear(),(t.includes("epg")||t.includes("reload"))&&(this.infoPromise=void 0),t.includes("reload")&&(this.unsubscribe=void 0,setTimeout(()=>{this.ensureSubscription(),this.notify()},3e3)),this.notify()}notify(){this.version++;for(const t of this.listeners)t()}info(){return this.infoPromise||(this.infoPromise=this.hass.callWS({type:"tv_planner/info"}),this.infoPromise.catch(()=>{this.infoPromise=void 0})),this.infoPromise}programmes(t,e){const i=`${t}-${e}`,s=Date.now()/1e3,r=this.cache.get(i);if(r&&s-r.created<300)return r.promise;const n=this.hass.callWS({type:"tv_planner/programmes",start:t,end:e}).then(t=>t.channels);if(n.catch(()=>this.cache.delete(i)),this.cache.set(i,{promise:n,created:s}),this.cache.size>30){const t=[...this.cache.entries()].sort((t,e)=>t[1].created-e[1].created)[0];this.cache.delete(t[0])}return n}detail(t){return this.hass.callWS({type:"tv_planner/programme",programme_id:t})}search(t){return this.hass.callWS({type:"tv_planner/search",query:t,limit:50})}async addRule(t,e,i){const s={type:"tv_planner/rule/add",rule_type:t,programme_id:e};void 0!==i&&(s.channel=i),await this.hass.callWS(s)}async setDedup(t,e){await this.hass.callWS({type:"tv_planner/rule/update",rule_id:t,dedup:e})}async removeRule(t){await this.hass.callWS({type:"tv_planner/rule/remove",rule_id:t})}async removeTimer(t){await this.hass.callWS({type:"tv_planner/timer/remove",uuid:t})}}const Kt=["subtitle","description","episode","off"];function Xt(t,e,i){i.number&&t.callService("media_player","play_media",{entity_id:e,media_content_id:i.number,media_content_type:"channel"})}let Yt=class extends ht{constructor(){super(...arguments),this.busy="",this.error="",this.keyHandler=t=>{"Escape"===t.key&&this.close()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.keyHandler),this.load()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.keyHandler)}async load(){const t=Jt.get(this.hass);try{[this.detail,this.info]=await Promise.all([t.detail(this.programme.id),t.info()])}catch(t){this.error=t?.message||Ot(this.hass,"error")}}close(){this.remove()}async toggle(t){const e=Jt.get(this.hass),i=this.detail?.f??this.programme.f??{},s=i[t],r={fav:"favorite",series:"series",once:"once",rem:"reminder"}[t];this.busy=t,this.error="";try{s?await e.removeRule(s):"once"===t&&i.dvr?await e.removeTimer(i.dvr):await e.addRule(r,this.programme.id,"fav"===t||"series"===t?null:void 0),this.detail=await e.detail(this.programme.id)}catch(t){this.error=t?.message||Ot(this.hass,"error")}finally{this.busy=""}}async setDedup(t){const e=this.detail?.f?.series;if(!e)return;const i=Jt.get(this.hass);this.busy="dedup",this.error="";try{await i.setDedup(e,t),this.detail=await i.detail(this.programme.id)}catch(t){this.error=t?.message||Ot(this.hass,"error")}finally{this.busy=""}}renderDedup(t){const e=this.detail?.dedup;if(!this.detail?.f?.series||!e)return G;const i=t=>Ot(this.hass,`dedup_${t}`);return B`<div class="dedup">
      <span class="muted">${Ot(this.hass,"dedup")}</span>
      ${t?B`<select
            .value=${e}
            ?disabled=${!!this.busy}
            @change=${t=>this.setDedup(t.target.value)}
          >
            ${Kt.map(t=>B`<option value=${t} ?selected=${t===e}>${i(t)}</option>`)}
          </select>`:B`<span>${i(e)}</span>`}
    </div>`}async cancelTimer(){const t=this.detail?.f?.dvr;if(t){this.busy="timer";try{await Jt.get(this.hass).removeTimer(t),this.detail=await Jt.get(this.hass).detail(this.programme.id)}catch(t){this.error=t?.message||Ot(this.hass,"error")}finally{this.busy=""}}}render(){const t=this.detail??this.programme,e=this.detail?.channel??this.channel,i=qt(),s=t.s<=i&&t.e>i,r=t.e<=i,n=this.detail?.f??t.f??{},o=this.info?.can_edit??!1,a=!!this.detail?.can_record&&!r,l=[t.ep,...(t.c??[]).slice(0,3),Bt(this.hass,t.e-t.s)].filter(Boolean);return B`
      <div class="backdrop" @click=${()=>this.close()}></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label=${t.t}>
        <button class="close" @click=${()=>this.close()} aria-label=${Ot(this.hass,"close")}>
          ${Pt($t,"icon")}
        </button>
        ${t.img?B`<div class="image" style="background-image:url('${t.img}')"></div>`:G}
        <div class="body">
          <div class="channel">
            ${Mt(e)}
            <div>
              <div class="ch-name">${e?.name??""}</div>
              <div class="muted">
                ${Zt(this.hass,t.s,i)}, ${Vt(this.hass,t.s)} –
                ${Vt(this.hass,t.e)}
              </div>
            </div>
          </div>
          <h2>${t.t}</h2>
          ${t.st?B`<div class="subtitle">${t.st}</div>`:G}
          <div class="meta muted">${l.join(" · ")}</div>
          ${s?B`<div class="progress big">
                <div style="width:${(i-t.s)/(t.e-t.s)*100}%"></div>
              </div>`:G}
          ${n.rec?B`<div class="rec-state">
                <span class="rec-dot ${"scheduled"===n.rec?"scheduled":""}"></span>
                ${Ot(this.hass,"recording"===n.rec?"recording":"scheduled")}
                ${o&&n.dvr&&!n.once&&!n.series?B`<button class="link" @click=${()=>this.cancelTimer()}>
                      ${Ot(this.hass,"cancel_timer")}
                    </button>`:G}
              </div>`:G}
          ${this.detail?.d?B`<p class="desc">${this.detail.d}</p>`:G}
          <div class="actions">
            ${this.action("fav",wt,Ot(this.hass,"favorite"),!!n.fav,o)}
            ${this.info?.dvr?B`${this.action("series",bt,Ot(this.hass,"series"),!!n.series,o&&!!this.detail?.can_record)}
                ${this.action("once",_t,Ot(this.hass,"record"),!!n.once||!!n.rec&&!n.series,o&&a)}`:G}
            ${r?G:this.action("rem",xt,Ot(this.hass,"remind"),!!n.rem,o)}
            ${this.mediaPlayer&&e?.number?B`<button
                  class="action tv"
                  @click=${()=>{Xt(this.hass,this.mediaPlayer,e),this.close()}}
                >
                  ${Pt(yt,"icon")}<span>${Ot(this.hass,"switch_on_tv")}</span>
                </button>`:G}
          </div>
          ${this.renderDedup(o)}
          ${!o&&this.info?B`<div class="muted small">${Ot(this.hass,"read_only")}</div>`:G}
          ${this.error?B`<div class="error">${this.error}</div>`:G}
        </div>
      </div>
    `}action(t,e,i,s,r){return B`<button
      class="action ${t}"
      aria-pressed=${s?"true":"false"}
      ?disabled=${!r||!!this.busy}
      @click=${()=>this.toggle(t)}
    >
      ${Pt(e,"icon")}<span>${i}</span>
    </button>`}};Yt.styles=[Nt,a`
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
    `],t([gt({attribute:!1})],Yt.prototype,"hass",void 0),t([gt({attribute:!1})],Yt.prototype,"programme",void 0),t([gt({attribute:!1})],Yt.prototype,"channel",void 0),t([gt({attribute:!1})],Yt.prototype,"mediaPlayer",void 0),t([ft()],Yt.prototype,"detail",void 0),t([ft()],Yt.prototype,"info",void 0),t([ft()],Yt.prototype,"busy",void 0),t([ft()],Yt.prototype,"error",void 0),Yt=t([pt("tv-planner-details")],Yt);class Qt extends ht{constructor(){super(...arguments),this.now=qt(),this.loadedWindow="",this.loading=!1,this.reloadPending=!1}setConfig(t){if(!t)throw new Error("Invalid configuration");this.config=t,this.loadedWindow=""}connectedCallback(){super.connectedCallback(),this.timer=window.setInterval(()=>{this.now=qt(),this.maybeLoad()},2e4),this.hass&&this.attach()}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this.timer),this.unlisten?.(),this.unlisten=void 0}attach(){if(this.unlisten||!this.hass)return;const t=Jt.get(this.hass);this.unlisten=t.listen(()=>{this.loadedWindow="",this.maybeLoad()})}willUpdate(t){t.has("hass")&&this.hass&&(this.isConnected&&this.attach(),this.info&&this.loadedWindow||this.maybeLoad())}async maybeLoad(){if(!this.hass||!this.config)return;if(this.loading)return void(this.reloadPending=!0);const[t,e]=this.window(),i=`${t}-${e}`;if(i===this.loadedWindow&&this.info)return;this.loading=!0;const s=Jt.get(this.hass);try{const[r,n]=await Promise.all([s.info(),s.programmes(t,e)]);this.info=r,this.data=n,this.error=void 0,this.loadedWindow=i}catch(t){this.error="not_loaded"===t?.code?Ot(this.hass,"not_loaded"):t?.message||String(t)}finally{this.loading=!1,this.reloadPending&&(this.reloadPending=!1,this.maybeLoad())}}channels(){const t=this.info?.channels??[],e=this.config.channels;if(!e?.length)return t;const i=new Map(t.map(t=>[t.key,t]));return e.map(t=>i.get(t)).filter(t=>!!t)}channel(t){return this.info?.channels.find(e=>e.key===t)}current(t,e=this.now){return this.data?.[t]?.find(t=>t.s<=e&&t.e>e)}following(t,e){return this.data?.[t]?.find(t=>t.s>=e)}tap(t,e){if(!this.hass)return;const i=this.config.tap_action??"details";"none"!==i&&("switch"===i&&this.config.media_player&&e?.number?Xt(this.hass,this.config.media_player,e):function(t,e,i,s){const r=document.createElement("tv-planner-details");r.hass=t,r.programme=e,r.channel=i,r.mediaPlayer=s,document.body.appendChild(r)}(this.hass,t,e,this.config.media_player))}renderMessage(){return this.error?B`<div class="message">${this.error}</div>`:this.info?null:B`<div class="message">${Ot(this.hass,"loading")}</div>`}}t([gt({attribute:!1})],Qt.prototype,"hass",void 0),t([ft()],Qt.prototype,"config",void 0),t([ft()],Qt.prototype,"info",void 0),t([ft()],Qt.prototype,"data",void 0),t([ft()],Qt.prototype,"error",void 0),t([ft()],Qt.prototype,"now",void 0);let te=class extends Qt{constructor(){super(...arguments),this.todoFetched=0}static getStubConfig(){return{mode:"channels",show_progress:!0}}static async getConfigElement(){return await Promise.resolve().then(function(){return ae}),document.createElement("tv-planner-card-editor")}getCardSize(){return Math.min(2+(this.config?.max_items??6),12)}window(){const t=this.now-this.now%3600;return[t-21600,t+3600*(("for_you"===this.config.mode?this.config.hours_ahead??12:4)+1)]}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.todoTimer)}render(){if(!this.config)return G;const t="for_you"===this.config.mode,e=this.config.title??Ot(this.hass,t?"for_you_title":"now_title");return B`<ha-card>
      <div class="header">
        <div class="title">${e}</div>
        <div class="clock">${this.hass?Vt(this.hass,this.now):""}</div>
      </div>
      ${this.renderMessage()??(t?this.renderForYou():this.renderChannels())}
    </ha-card>`}renderChannels(){const t=this.channels().map(t=>({channel:t,programme:this.current(t.key)})).slice(0,this.config.max_items??50);return t.length?B`<div class="list">${t.map(t=>this.row(t.channel,t.programme))}</div>`:B`<div class="message">${Ot(this.hass,"no_data")}</div>`}row(t,e,i){if(!this.hass)return G;const s=e&&!1!==this.config.show_next?this.following(t.key,e.e):void 0,r=e?(this.now-e.s)/(e.e-e.s):0;return B`<div
      class="row ${e?"clickable":""}"
      @click=${()=>e&&this.tap(e,t)}
    >
      ${Mt(t)}
      <div class="main">
        ${e?B`<div class="title-line">
                <span class="ptitle ellipsis">${e.t}</span>${Lt(e.f)}
              </div>
              <div class="sub ellipsis muted">
                ${i??B`${Vt(this.hass,e.s)} – ${Vt(this.hass,e.e)}`}${e.st?B` · ${e.st}`:G}
              </div>
              ${!1!==this.config.show_progress?B`<div class="progress-line">
                    <div class="progress"><div style="width:${100*Math.min(r,1)}%"></div></div>
                    <span class="left muted">${Ot(this.hass,"left",{d:Bt(this.hass,e.e-this.now)})}</span>
                  </div>`:G}
              ${s?B`<div class="next ellipsis muted">
                    ${Ot(this.hass,"then")} ${Vt(this.hass,s.s)} · ${s.t}
                  </div>`:G}`:B`<div class="muted">${Ot(this.hass,"no_data")}</div>`}
      </div>
    </div>`}renderForYou(){const t=this.hass,e=[],i=[],s=this.now+3600*(this.config.hours_ahead??12);for(const t of this.channels())for(const r of this.data?.[t.key]??[])(r.f?.fav||r.f?.rem||r.f?.rec||r.f?.once)&&(r.s<=this.now&&r.e>this.now?e.push([t,r]):r.s>this.now&&r.s<s&&i.push([t,r]));i.sort((t,e)=>t[1].s-e[1].s);const r=this.config.max_items??6,n=this.streams(),o=!e.length&&!n.length;return B`
      ${e.length?B`<div class="section">${Ot(t,"running_favorites")}</div>
            <div class="list">${e.slice(0,r).map(([t,e])=>this.row(t,e))}</div>`:G}
      ${n.length?B`<div class="section">${Pt(kt,"flag twitch")} ${Ot(t,"twitch_live")}</div>
            <div class="list">${n.map(t=>this.streamRow(t))}</div>`:G}
      ${o?B`<div class="message">${Ot(t,"nothing_now")}</div>`:G}
      ${i.length?B`<div class="section">${Ot(t,"upcoming_favorites")}</div>
            <div class="list compact">
              ${i.slice(0,r).map(([e,i])=>B`<div class="later clickable" @click=${()=>this.tap(i,e)}>
                  <span class="time">${Vt(t,i.s)}</span>
                  ${Mt(e)}
                  <span class="ptitle ellipsis">${i.t}</span>
                  ${Lt(i.f)}
                </div>`)}
            </div>`:G}
    `}twitchCandidates(){const t=this.hass,e=this.config.twitch??{};if(e.entities?.length)return e.entities;const i=Object.keys(t.states).filter(e=>e.startsWith("sensor.")&&("twitch"===t.entities?.[e]?.platform||"channel_picture"in t.states[e].attributes&&"followers"in t.states[e].attributes));if(!e.todo)return i;if(!this.todoOrder)return[];const s=new Map;for(const e of i){const i=String(t.states[e].attributes.friendly_name??"").toLowerCase();s.set(i,e),s.set(e.toLowerCase(),e),s.set(e.split(".")[1].toLowerCase(),e)}return this.todoOrder.map(t=>s.get(t.trim().toLowerCase())).filter(t=>!!t)}async loadTodoOrder(){const t=this.config.twitch?.todo;if(t&&this.hass){this.todoFetched=Date.now();try{const e=await this.hass.callWS({type:"todo/item/list",entity_id:t});this.todoOrder=e.items.filter(t=>"completed"!==t.status).map(t=>t.summary)}catch{this.todoOrder=[]}}}streams(){const t=this.hass,e=this.config.twitch;if(!e||!1===e.show)return[];e.todo&&Date.now()-this.todoFetched>6e4&&(window.clearTimeout(this.todoTimer),this.todoTimer=window.setTimeout(()=>this.loadTodoOrder(),0));let i=this.twitchCandidates().map(e=>t.states[e]).filter(t=>!!t&&"streaming"===t.state).map(t=>({entity:t,name:String(t.attributes.friendly_name??t.entity_id),started:t.attributes.started_at?Date.parse(t.attributes.started_at)/1e3:0,viewers:Number(t.attributes.viewers??0)}));const s=e.sort??"list";return"viewers"===s?i.sort((t,e)=>e.viewers-t.viewers):"started"===s?i.sort((t,e)=>t.started-e.started):"name"===s&&i.sort((t,e)=>t.name.localeCompare(e.name)),e.max&&(i=i.slice(0,e.max)),i}streamRow(t){const e=this.hass,i=t.entity.attributes,s=i.channel_picture||i.entity_picture;return B`<div
      class="row clickable"
      @click=${()=>this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:t.entity.entity_id},bubbles:!0,composed:!0}))}
    >
      <div class="avatar">
        ${s?B`<img src=${s} alt="" referrerpolicy="no-referrer" />`:Pt(At,"flag")}
        <span class="live">LIVE</span>
      </div>
      <div class="main">
        <div class="title-line"><span class="ptitle ellipsis">${t.name}</span></div>
        <div class="sub ellipsis muted">${[i.game,i.title].filter(Boolean).join(" · ")}</div>
        <div class="sub ellipsis muted">
          ${t.started?Ot(e,"live_since",{t:Vt(e,t.started),d:Bt(e,this.now-t.started)}):G}${t.viewers?B` · ${Ot(e,"viewers",{n:t.viewers})}`:G}
        </div>
      </div>
    </div>`}};te.styles=[Nt,a`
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
    `],t([ft()],te.prototype,"todoOrder",void 0),te=t([pt("tv-planner-now-card")],te);const ee=["next","20:15","22:00"];let ie=class extends Qt{constructor(){super(...arguments),this.selected=0}static getStubConfig(){return{times:ee}}static async getConfigElement(){return await Promise.resolve().then(function(){return ae}),document.createElement("tv-planner-card-editor")}getCardSize(){return Math.min(2+(this.config?.max_items??6),12)}get times(){const t=(this.config.times??ee).filter(t=>"next"===t||/^\d{1,2}:\d{2}$/.test(t));return t.length?t:ee}target(){const t=this.times[Math.min(this.selected,this.times.length-1)];if("next"===t||!this.hass)return null;let e=It(this.hass,this.now,t);return e+7200<this.now&&(e=It(this.hass,this.now+86400,t)),e}window(){const t=this.target()??this.now,e=t-t%3600;return[e-21600,e+21600]}pick(t){const e=this.target();if(null===e){const e=this.current(t);return this.following(t,e?e.e:this.now)}return this.current(t,e)??this.following(t,e)}render(){if(!this.config)return G;const t=this.hass,e=this.target();return B`<ha-card>
      <div class="header">
        <div class="title">${this.config.title??Ot(t,"next_title")}</div>
        ${null!==e&&t?B`<div class="clock">${Zt(t,e,this.now)}</div>`:G}
      </div>
      ${this.times.length>1?B`<div class="tabs">
            ${this.times.map((e,i)=>B`<button
                class="chip"
                aria-pressed=${i===this.selected?"true":"false"}
                @click=${()=>{this.selected=i,this.maybeLoad()}}
              >
                ${"next"===e?Ot(t,"after"):e}
              </button>`)}
          </div>`:G}
      ${this.renderMessage()??this.renderList()}
    </ha-card>`}renderList(){const t=this.hass,e=this.channels().map(t=>({channel:t,programme:this.pick(t.key)})).filter(t=>t.programme).slice(0,this.config.max_items??50);return e.length?B`<div class="list">
      ${e.map(({channel:e,programme:i})=>{const s=i,r=s.s>this.now?Ot(t,"starts_in",{d:Bt(t,s.s-this.now)}):"";return B`<div class="row clickable" @click=${()=>this.tap(s,e)}>
          ${Mt(e)}
          <div class="time"><div class="start">${Vt(t,s.s)}</div></div>
          <div class="main">
            <div class="title-line"><span class="ptitle ellipsis">${s.t}</span>${Lt(s.f)}</div>
            <div class="sub ellipsis muted">
              ${[r,Bt(t,s.e-s.s),s.st].filter(Boolean).join(" · ")}
            </div>
          </div>
        </div>`})}
    </div>`:B`<div class="message">${Ot(t,"no_data")}</div>`}};ie.styles=[Nt,a`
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
    `],t([ft()],ie.prototype,"selected",void 0),ie=t([pt("tv-planner-next-card")],ie);const se=76;let re,ne=class extends Qt{constructor(){super(...arguments),this.day=0,this.searching=!1,this.scrollDay=-1,this.gridLeft=0,this.details=new Map}static getStubConfig(){return{show_preview:!0}}static async getConfigElement(){return await Promise.resolve().then(function(){return ae}),document.createElement("tv-planner-card-editor")}getCardSize(){return 10}getGridOptions(){return{columns:"full",rows:8,min_rows:4}}get pxPerSecond(){return(this.config.hour_width??240)/3600}get rowHeight(){return this.config.row_height??56}dayStart(){return this.hass?Ft(this.hass,this.now,this.day):this.now}window(){const t=this.dayStart();return[t-14400,t+97200]}updated(t){super.updated(t),t.has("searching")&&this.searching&&this.searchInput?.focus();const e=this.scroller;this.data&&e&&(e===this.scrollEl||(this.scrollEl=e,this.scrollDay!==this.day)?this.scrollDay!==this.day&&(this.scrollDay=this.day,this.scrollToNow(!1)):e.scrollLeft=this.gridLeft)}scrollToNow(t=!0){if(!this.scroller)return;const e=this.dayStart(),i=this.scroller.clientWidth-se,s=((0===this.day?this.now:e+64800)-e)*this.pxPerSecond-.25*i;this.scroller.scrollTo({left:Math.max(0,s),behavior:t?"smooth":"auto"})}goNow(){this.closeSearch(),0===this.day?this.updateComplete.then(()=>this.scrollToNow()):this.setDay(0)}toggleSearch(){const t=this.searchOpenOnPress??this.searching;this.searchOpenOnPress=void 0,t?this.closeSearch():this.searching=!0}closeSearch(){this.searching&&(this.searching=!1,this.results=void 0)}setDay(t){this.day=t,this.focused=void 0,this.preview=void 0,this.maybeLoad()}focusProgramme(t,e){if(this.focused?.programme.id===t.id)return;if(this.focused={programme:t,channel:e},!1===this.config.show_preview||!this.hass)return;window.clearTimeout(this.previewTimer);const i=this.details.get(t.id);this.preview=i,i||(this.previewTimer=window.setTimeout(async()=>{try{const e=await Jt.get(this.hass).detail(t.id);this.details.set(t.id,e),this.focused?.programme.id===t.id&&(this.preview=e)}catch{}},250))}async search(t){if(this.hass)if(t.trim().length<2)this.results=void 0;else try{this.results=await Jt.get(this.hass).search(t)}catch{this.results=[]}}render(){if(!this.config)return G;const t=this.hass,e=Math.max(1,Math.min(this.config.days??this.info?.days_ahead??7,14));return B`<ha-card>
      <div class="header">
        <div class="title">${this.config.title??Ot(t,"epg_title")}</div>
        <div class="clock">${t?Vt(t,this.now):""}</div>
      </div>
      <div class="toolbar">
        <button class="chip now-btn" @click=${()=>this.goNow()}>
          ${Ot(t,"now")}
        </button>
        ${this.searching?B`<div class="search">
              <input
                type="search"
                placeholder=${Ot(t,"search")}
                @input=${t=>this.search(t.target.value)}
                @keydown=${t=>{"Escape"===t.key&&(t.stopPropagation(),this.closeSearch())}}
                @blur=${t=>{t.target.value.trim()||this.closeSearch()}}
              />
            </div>`:B`<div class="days">
              ${t?Array.from({length:e},(t,e)=>e).map(e=>B`<button
                      class="chip"
                      aria-pressed=${e===this.day?"true":"false"}
                      @click=${()=>this.setDay(e)}
                    >
                      ${Zt(t,Ft(t,this.now,e)+43200,this.now)}
                    </button>`):G}
            </div>`}
        <button
          class="icon-btn"
          aria-label=${this.searching?Ot(t,"close"):Ot(t,"search")}
          title=${this.searching?Ot(t,"close"):Ot(t,"search")}
          aria-pressed=${this.searching?"true":"false"}
          @pointerdown=${()=>this.searchOpenOnPress=this.searching}
          @click=${()=>this.toggleSearch()}
        >
          ${Pt(this.searching?$t:Et,"icon")}
        </button>
      </div>
      ${this.renderMessage()??(this.searching&&this.results?this.renderResults():B`${this.renderPreview()}${this.renderGrid()}`)}
    </ha-card>`}renderResults(){const t=this.hass;return this.results?.length?B`<div class="results">
      ${this.results.map(e=>{const i=this.channel(e.ch??"");return B`<div class="result" @click=${()=>this.tap(e,i)}>
          <div class="when">
            <div class="muted small">${Zt(t,e.s,this.now)}</div>
            <div class="strong">${Vt(t,e.s)}</div>
          </div>
          ${Mt(i)}
          <div class="main">
            <div class="strong ellipsis">${e.t} ${Lt(e.f)}</div>
            ${e.st?B`<div class="muted small ellipsis">${e.st}</div>`:G}
          </div>
        </div>`})}
    </div>`:B`<div class="message">${Ot(t,"no_results")}</div>`}renderPreview(){if(!1===this.config.show_preview||!this.hass)return G;let t=this.focused;if(!t){const e=this.channels()[0],i=e?this.current(e.key):void 0;e&&i&&(t={channel:e,programme:i})}if(!t)return B`<div class="preview"></div>`;const e=this.hass,i=this.preview?.id===t.programme.id?this.preview:t.programme,s=i.s<=this.now&&i.e>this.now,r="d"in i?i.d:null,n=[i.ep,i.st].filter(Boolean).join(" · ");return B`<div class="preview" @click=${()=>this.tap(t.programme,t.channel)}>
      ${i.img?B`<div class="pimg" style="background-image:url('${i.img}')"></div>`:G}
      <div class="pmain">
        <div class="pmeta muted">
          <span class="ellipsis">
            ${t.channel.name} · ${Zt(e,i.s,this.now)} ${Vt(e,i.s)} –
            ${Vt(e,i.e)} · ${Bt(e,i.e-i.s)}
          </span>
          ${s?B`<div class="progress pprog"><div style="width:${(this.now-i.s)/(i.e-i.s)*100}%"></div></div>`:G}
        </div>
        <div class="ptitle ellipsis">${i.t} ${Lt(i.f)}</div>
        ${n?B`<div class="psub ellipsis">${n}</div>`:G}
        ${r?B`<div class="pdesc muted">${r}</div>`:G}
      </div>
    </div>`}renderGrid(){const t=this.hass,e=this.channels();if(!e.length)return B`<div class="message">${Ot(t,"no_data")}</div>`;const i=this.dayStart(),s=i+97200,r=this.pxPerSecond,n=(s-i)*r,o=this.now>=i&&this.now<s?(this.now-i)*r:null,a=[];for(let t=i;t<=s;t+=1800)a.push(t);const l=this.config.height?`${this.config.height}px`:"auto";return B`<div
      class="scroller"
      style="max-height:${l}"
      @scroll=${t=>this.gridLeft=t.target.scrollLeft}
    >
      <div class="canvas" style="width:${n+se}px">
        <div class="ruler" style="height:${30}px">
          <div class="corner" style="width:${se}px"></div>
          <div class="ticks" style="width:${n}px">
            ${a.map(e=>{const s=(e-i)*r,n=null!==o&&Math.abs(s-o)<44;return B`<div class="tick ${(e-i)%3600==0?"full":""}" style="left:${s}px">
                ${n?G:B`<span>${Vt(t,e)}</span>`}
              </div>`})}
            ${null!==o?B`<div class="now-bubble" style="left:${o}px">${Vt(t,this.now)}</div>`:G}
          </div>
        </div>
        <div class="rows">
          ${e.map(t=>this.renderRow(t,i,s,r,o))}
          ${null!==o?B`<div class="now-line" style="left:${se+o}px"></div>`:G}
        </div>
      </div>
    </div>`}renderRow(t,e,i,s,r){const n=this.hass,o=(this.data?.[t.key]??[]).filter(t=>t.e>e&&t.s<i);return B`<div class="row" style="height:${this.rowHeight}px">
      <div class="channel" style="width:${se}px" title=${t.name}>
        ${Mt(t)}
      </div>
      <div class="cells">
        ${o.map(o=>{const a=(Math.max(o.s,e)-e)*s,l=(Math.min(o.e,i)-e)*s,c=Math.max(l-a,2),h=null!==r&&o.s<=this.now&&o.e>this.now,d=o.e<=this.now,p=h?r-a:0,u=h&&l-r>=110,m=u?p+8:8,g=this.focused?.programme.id===o.id;return B`<button
            class="cell ${h?"running":""} ${d?"past":""} ${g?"focused":""} ${o.f?.fav?"fav":""}"
            style="left:${a}px;width:${c}px"
            title=${`${Vt(n,o.s)} ${o.t}`}
            @mouseenter=${()=>this.focusProgramme(o,t)}
            @focus=${()=>this.focusProgramme(o,t)}
            @click=${()=>this.tap(o,t)}
          >
            ${h?B`<span class="elapsed" style="width:${p}px"></span>`:G}
            ${c>24?B`<span class="inner ${u?"":"sticky"}" style="padding-left:${m}px">
                  <span class="ctitle">${o.t}</span>
                  <span class="ctime">${Vt(n,o.s)} ${Lt(o.f)}</span>
                </span>`:G}
          </button>`})}
      </div>
    </div>`}};ne.styles=[Nt,a`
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
        left: ${o(se)}px;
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
    `],t([ft()],ne.prototype,"day",void 0),t([ft()],ne.prototype,"focused",void 0),t([ft()],ne.prototype,"preview",void 0),t([ft()],ne.prototype,"searching",void 0),t([ft()],ne.prototype,"results",void 0),t([vt(".scroller")],ne.prototype,"scroller",void 0),t([vt(".search input")],ne.prototype,"searchInput",void 0),ne=t([pt("tv-planner-epg-card")],ne),window.customCards=window.customCards||[],window.customCards.push({type:"tv-planner-now-card",name:"TV Planner: On now",description:"What is on now on your channels, or only your favorites and live Twitch streamers.",preview:!1},{type:"tv-planner-next-card",name:"TV Planner: Up next",description:"What comes next, at 20:15 or at any other time.",preview:!1},{type:"tv-planner-epg-card",name:"TV Planner: Guide",description:"Programme guide grid with a line for the current time.",preview:!1}),console.info("%c TV PLANNER %c cards loaded","background:#03a9f4;color:#fff;border-radius:3px;padding:1px 4px","");let oe=class extends ht{constructor(){super(...arguments),this.config={},this.allChannels=[],this.ready=!1,this.label=t=>Ot(this.hass,{title:"e_title",mode:"e_mode",max_items:"e_max_items",show_progress:"e_show_progress",show_next:"e_show_next",hours_ahead:"e_hours_ahead",media_player:"e_media_player",tap_action:"e_tap_action",twitch_show:"e_twitch",twitch_entities:"e_twitch_entities",twitch_todo:"e_twitch_todo",twitch_sort:"e_twitch_sort",twitch_max:"e_twitch_max",times:"e_times",hour_width:"e_hour_width",row_height:"e_row_height",height:"e_height",show_preview:"e_show_preview",days:"e_days"}[t.name]??t.name)}setConfig(t){this.config=t}connectedCallback(){super.connectedCallback(),(customElements.get("ha-form")&&customElements.get("ha-entity-picker")?Promise.resolve():(re??=(async()=>{const t=await(window.loadCardHelpers?.());if(!t)return;const e=await t.createCardElement({type:"entities",entities:[]});await(e?.constructor?.getConfigElement?.())})(),re)).then(()=>this.ready=!0)}updated(){this.hass&&!this.allChannels.length&&Jt.get(this.hass).info().then(t=>this.allChannels=t.channels).catch(()=>{})}get kind(){const t=String(this.config.type??"");return t.includes("next")?"next":t.includes("epg")?"epg":"now"}schema(){const t=this.hass,e=t=>({select:{mode:"dropdown",options:t.map(([t,e])=>({value:t,label:e}))}}),i=[{name:"title",selector:{text:{}}},{name:"media_player",selector:{entity:{domain:"media_player"}}},{name:"tap_action",selector:e([["details",Ot(t,"e_tap_details")],["switch",Ot(t,"e_tap_switch")],["none",Ot(t,"e_tap_none")]])}];if("now"===this.kind){const s="for_you"===this.config.mode,r=[{name:"mode",selector:e([["channels",Ot(t,"e_mode_channels")],["for_you",Ot(t,"e_mode_for_you")]])},...i,{name:"max_items",selector:{number:{min:1,max:50,mode:"box"}}},{name:"show_progress",selector:{boolean:{}}},{name:"show_next",selector:{boolean:{}}}];return s&&(r.push({name:"hours_ahead",selector:{number:{min:1,max:48,mode:"box"}}},{name:"twitch_show",selector:{boolean:{}}}),this.config.twitch?.show&&r.push({name:"twitch_entities",selector:{entity:{multiple:!0,filter:{integration:"twitch",domain:"sensor"}}}},{name:"twitch_todo",selector:{entity:{domain:"todo"}}},{name:"twitch_sort",selector:e([["list",Ot(t,"e_sort_list")],["viewers",Ot(t,"e_sort_viewers")],["started",Ot(t,"e_sort_started")],["name",Ot(t,"e_sort_name")]])},{name:"twitch_max",selector:{number:{min:0,max:50,mode:"box"}}})),r}return"next"===this.kind?[...i,{name:"times",selector:{text:{}}},{name:"max_items",selector:{number:{min:1,max:50,mode:"box"}}}]:[...i,{name:"show_preview",selector:{boolean:{}}},{name:"days",selector:{number:{min:1,max:14,mode:"box"}}},{name:"hour_width",selector:{number:{min:120,max:600,step:10,mode:"box"}}},{name:"row_height",selector:{number:{min:40,max:100,mode:"box"}}},{name:"height",selector:{number:{min:0,max:2e3,step:10,mode:"box"}}}]}formData(){const t=this.config;return{...t,mode:t.mode??"channels",tap_action:t.tap_action??"details",show_progress:t.show_progress??!0,show_next:t.show_next??!0,show_preview:t.show_preview??!0,times:(t.times??["next","20:15","22:00"]).join(", "),twitch_show:t.twitch?.show??!1,twitch_entities:t.twitch?.entities??[],twitch_todo:t.twitch?.todo??"",twitch_sort:t.twitch?.sort??"list",twitch_max:t.twitch?.max??0}}changed(t){const e=t.detail.value,i={type:this.config.type};this.config.channels?.length&&(i.channels=this.config.channels);for(const[t,s]of Object.entries(e))t.startsWith("twitch_")||"type"===t||"channels"===t||"twitch"===t||""!==s&&null!=s&&("times"!==t?i[t]=s:i.times=String(s).split(/[,\s]+/).map(t=>t.trim()).filter(Boolean));if("now"===this.kind&&"for_you"===e.mode){const t={show:!!e.twitch_show};e.twitch_entities?.length&&(t.entities=e.twitch_entities),e.twitch_todo&&(t.todo=e.twitch_todo),e.twitch_sort&&"list"!==e.twitch_sort&&(t.sort=e.twitch_sort),e.twitch_max&&(t.max=Number(e.twitch_max)),i.twitch=t}this.fire(i)}fire(t){this.config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}setChannels(t){const e={...this.config};t.length?e.channels=t:delete e.channels,this.fire(e)}move(t,e){const i=[...this.config.channels??[]],s=t+e;s<0||s>=i.length||([i[t],i[s]]=[i[s],i[t]],this.setChannels(i))}render(){if(!this.hass)return G;const t=this.config.channels??[],e=new Map(this.allChannels.map(t=>[t.key,t])),i=this.allChannels.filter(e=>!t.includes(e.key));return B`
      ${this.ready?B`<ha-form
            .hass=${this.hass}
            .data=${this.formData()}
            .schema=${this.schema()}
            .computeLabel=${this.label}
            @value-changed=${this.changed}
          ></ha-form>`:G}
      <div class="channels">
        <div class="label">${Ot(this.hass,"e_channels")}</div>
        ${t.map((i,s)=>B`<div class="sel">
            <span class="name">${e.get(i)?.name??i}</span>
            <button @click=${()=>this.move(s,-1)} ?disabled=${0===s}>${Pt(St,"i")}</button>
            <button @click=${()=>this.move(s,1)} ?disabled=${s===t.length-1}>
              ${Pt(Ct,"i")}
            </button>
            <button @click=${()=>this.setChannels(t.filter(t=>t!==i))}>${Pt($t,"i")}</button>
          </div>`)}
        <div class="pool">
          ${i.map(e=>B`<button class="add" @click=${()=>this.setChannels([...t,e.key])}>+ ${e.name}</button>`)}
        </div>
        ${t.length?B`<button class="link" @click=${()=>this.setChannels([])}>${Ot(this.hass,"e_all")}</button>`:G}
      </div>
    `}};oe.styles=a`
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
  `,t([gt({attribute:!1})],oe.prototype,"hass",void 0),t([ft()],oe.prototype,"config",void 0),t([ft()],oe.prototype,"allChannels",void 0),t([ft()],oe.prototype,"ready",void 0),oe=t([pt("tv-planner-card-editor")],oe);var ae=Object.freeze({__proto__:null,get TvPlannerCardEditor(){return oe}});
