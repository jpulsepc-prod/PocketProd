var ia=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},vt=ia,sa=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,o),t.length),c=Math.min(this._storageCapacity()-o,l),d=l-c;return this._copy(t,0,this.storage,o,c),this._copy(t,c,this.storage,0,d),Atomics.store(this.write_ptr,0,(o+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let l=!Number.isInteger(t),c=Math.min(this._availableRead(n,o),l?t.length:t);if(l){let d=Math.min(this._storageCapacity()-n,c),u=c-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,u)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,l,c){for(let d=0;d<c;d++)o[l+d]=t[n+d]}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=r)}return r},yt=sa,oa=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,l=void 0){if(l===void 0?l=r.DefaultArrayCapacity:l=Math.max(l,r.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*l;return t.getStorageForCapacity(c,o)}constructor(t,n,o,l,c=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=r.DefaultArrayCapacity:c=Math.max(c,r.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=r)}return r},la=oa;var pa=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent);let l=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,o,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,u)=>{let p=0;switch(d){case"wam-automation":p=r.WamAutomationEventBytes;break;case"wam-transport":p=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":p=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":p=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=p,this._encodeEventType[d]=u,this._decodeEventType[u]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,l===void 0?l=r.DefaultExtraBytesPerEvent:l=Math.max(l,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(o)?o:-1),l+=8,l}_encode(t){let n=0,{type:o,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:d}=t,u=this._encodeParameterId[d.id],{value:p,normalized:g}=d;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:d}=t,{currentBar:u,currentBarStarted:p,tempo:g,timeSigNumerator:x,timeSigDenominator:m,playing:h}=d;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setFloat64(n,g),n+=8,this._eventBytesView.setUint8(n,x),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:d}=t,{bytes:u}=d,p=0;for(;p<3;)this._eventBytesView.setUint8(n,u[p]),n+=1,p++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:x}=t;c=new TextEncoder().encode(x.instanceId)}else{let{data:x}=t;c=x.bytes}let d=c.length,u=this._eventSizeBytes[o];n=this._writeHeader(u+d,o,l),this._eventBytesView.setUint32(n,d),n+=4;let p=n+d;p>this._eventBytesAvailable&&console.error(`Event requires ${p} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(c),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let u=this._decodeParameterId[l];return{type:n,time:o,data:{id:u,value:c,normalized:d}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let p=this._eventBytesView.getUint8(t);t+=1;let g=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:l,currentBarStarted:c,tempo:d,timeSigNumerator:u,timeSigDenominator:p,playing:g}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],c=0;for(;c<3;)l[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:o,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(l);if(c.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let u={instanceId:new TextDecoder().decode(c)};return{type:n,time:o,data:u}}else return{type:n,time:o,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,l=0,c=0;for(;c<n;){let d=t[c],u=this._encode(d),p=u.byteLength,g=0;if(o>=p)p===0?l++:g=this._rb.push(u);else break;o-=g,c++}return c-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let l=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,l-4);o=this._rb.pop(c),n-=o;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=r)}return r},_t=pa,ca=(e,a,...r)=>{let s=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},Se=ca,da=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=r)}return r},ua=da,ga=e=>{let a=globalThis,r=(c,d)=>d===0?c:c**1.5**-d,s=(c,d)=>d===0?c:c**1.5**d,t=(c,d,u,p=0)=>r(d===0&&u===1?c:(c-d)/(u-d)||0,p),n=(c,d,u,p=0)=>d===0&&u===1?s(c,p):s(c,p)*(u-d)+d,o=(c,d,u)=>c>=d&&c<=u;class l{constructor(d,u={}){let{type:p,label:g,defaultValue:x,minValue:m,maxValue:h,discreteStep:i,exponent:f,choices:y,units:v}=u;p===void 0&&(p="float"),g===void 0&&(g=""),x===void 0&&(x=0),y===void 0&&(y=[]),p==="boolean"||p==="choice"?(i=1,m=0,y.length?h=y.length-1:h=1):(m===void 0&&(m=0),h===void 0&&(h=1),i===void 0&&(i=0),f===void 0&&(f=0),v===void 0&&(v=""));let M=`Param config error | ${d}: `;if(m>=h)throw Error(M.concat("minValue must be less than maxValue"));if(!o(x,m,h))throw Error(M.concat("defaultValue out of range"));if(i%1||i<0)throw Error(M.concat("discreteStep must be a non-negative integer"));if(i>0&&(m%1||h%1||x%1))throw Error(M.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(p==="choice"&&!y.length)throw Error(M.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=g,this.type=p,this.defaultValue=x,this.minValue=m,this.maxValue=h,this.discreteStep=i,this.exponent=f,this.choices=y,this.units=v}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(a.AudioWorkletProcessor){let c=a.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=l)}return l},ha=ga,ba=e=>{let a=globalThis,r=128,s="0_0";class t{static _tables;static _tableReferences;constructor(o,l,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(r),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=o;this._discrete=!!d,this._N=this._discrete?0:l,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===s)return;let{id:l}=this.info,c=t._tableReferences[o];if(c){let d=c.indexOf(l);d!==-1&&c.splice(d,1),c.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,o].join("_"),c=this._tableKey,{id:d}=this.info;if(l!==c){if(t._tables[l]){let u=t._tableReferences[l];u?u.push(d):t._tableReferences[l]=[d]}else{let u=Math.abs(o);u=Math.pow(3-u,u*(u+2));let p=u===1,g=this._N,x=new Float32Array(g+1);if(p)for(let m=0;m<=g;++m)x[m]=m/g;else for(let m=0;m<=g;++m)x[m]=(m/g)**u;t._tables[l]=x,t._tableReferences[l]=[d]}this._removeTableReference(c),this._skew=o,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(o,l=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,l){if(this.done)return;let c=l-o,d=0,u=this._N-this._n;if(this._discrete||!u)d=c;else{if(u<c&&(d=Math.min(c-u,r),l-=d),l>o)if(this._inverted)for(let p=o;p<l;++p){let g=1-this._table[this._N-++this._n];this.values[p]=this._startValue+g*this._deltaValue}else for(let p=o;p<l;++p){let g=this._table[++this._n];this.values[p]=this._startValue+g*this._deltaValue}d>0&&(o=l,l+=d)}d>0&&(this.values.fill(this._endValue,o,l),this._filled+=d),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},ma=ba,fa=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:s}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:l,WamParameterInterpolator:c}=t;class d extends r{constructor(p){super();let{groupId:g,moduleId:x,instanceId:m,useSab:h}=p.processorOptions;if(!x)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=g,this.moduleId=x,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!h&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...p){let g=0;for(;g<p.length;)this._eventQueue.push({id:0,event:p[g]}),g++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...p){s.emitEvents(this,...p)}clearEvents(){this._eventQueue=[]}process(p,g,x){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),h=0;for(;h<m.length;){let{range:i,events:f}=m[h],[y,v]=i,M=0;for(;M<f.length;)this._processEvent(f[M]),M++;this._interpolateParameterValues(y,v),this._process(y,v,p,g,x),h++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(p=>{let g=this._parameterInfo[p];this._parameterState[p]=new l(this._parameterInfo[p]),this._parameterInterpolators[p]=new c(g,256)})}_configureSab(){let g=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(g),this._eventReader.setParameterIds(g)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:g}})}async _onMessage(p){if(p.data.request){let{id:g,request:x,content:m}=p.data,h={id:g,response:x},i=x.split("/"),f=i[0],y=i[1];if(h.content="error",f==="get")if(y==="parameterInfo"){let{parameterIds:v}=m;v.length||(v=Object.keys(this._parameterInfo));let M={},k=0;for(;k<v.length;){let _=v[k];M[_]=this._parameterInfo[_],k++}h.content=M}else if(y==="parameterValues"){let{normalized:v,parameterIds:M}=m;h.content=this._getParameterValues(v,M)}else y==="state"?h.content=this._getState():y==="compensationDelay"&&(h.content=this.getCompensationDelay());else if(f==="set"){if(y==="parameterValues"){let{parameterValues:v}=m;this._setParameterValues(v,!0),delete h.content}else if(y==="state"){let{state:v}=m;this._setState(v),delete h.content}}else if(f==="add"){if(y==="event"){let{event:v}=m;this._eventQueue.push({id:g,event:v}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(y==="events"){let v=this._eventQueue.map(M=>M.id);this.clearEvents(),h.content=v}}else if(f==="connect"){if(y==="events"){let{wamInstanceId:v,output:M}=m;this._connectEvents(v,M),delete h.content}}else if(f==="disconnect"){if(y==="events"){let{wamInstanceId:v,output:M}=m;this._disconnectEvents(v,M),delete h.content}}else if(f==="initialize"){if(y==="processor")this._initialize(),this._initialized=!0,delete h.content;else if(y==="eventSab"){let{mainToAudioEventSab:v,audioToMainEventSab:M}=m;this._audioToMainEventSab=M,this._mainToAudioEventSab=v;let k=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,k),this._eventReader=new o(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete h.content}}this.port.postMessage(h)}else p.data.destroy&&this.destroy()}_onTransport(p){console.error("_onTransport not implemented!")}_onMidi(p){console.error("_onMidi not implemented!")}_onSysex(p){console.error("_onMidi not implemented!")}_onMpe(p){console.error("_onMpe not implemented!")}_onOsc(p){console.error("_onOsc not implemented!")}_setState(p){p.parameterValues&&this._setParameterValues(p.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(p,g){let x={};(!g||!g.length)&&(g=Object.keys(this._parameterState));let m=0;for(;m<g.length;){let h=g[m],i=this._parameterState[h];x[h]={id:h,value:p?i.normalizedValue:i.value,normalized:p},m++}return x}_setParameterValues(p,g){let x=Object.keys(p),m=0;for(;m<x.length;)this._setParameterValue(p[x[m]],g),m++}_setParameterValue(p,g){let{id:x,value:m,normalized:h}=p,i=this._parameterState[x];if(!i)return;h?i.normalizedValue=m:i.value=m;let f=this._parameterInterpolators[x];g?f.setEndValue(i.value):f.setStartValue(i.value)}_interpolateParameterValues(p,g){let x=Object.keys(this._parameterInterpolators),m=0;for(;m<x.length;)this._parameterInterpolators[x[m]].process(p,g),m++}_connectEvents(p,g){s.connectEvents(this.groupId,this.instanceId,p,g)}_disconnectEvents(p,g){if(typeof p>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,p,g)}_getProcessingSlices(){let p="add/event",{currentTime:g,sampleRate:x}=a,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((v,M)=>v.event.time-M.event.time),this._eventQueueRequiresSort=!1);let h=0;for(;h<this._eventQueue.length;){let{id:v,event:M}=this._eventQueue[h],k=M.time-g,_=k>0?Math.round(k*x):0;if(_<this._samplesPerQuantum)m[_]?m[_].push(M):m[_]=[M],v?this.port.postMessage({id:v,response:p}):this._eventSabReady?this._eventWriter.write(M):this.port.postMessage({event:M}),this._eventQueue.shift(),h=-1;else break;h++}let i=[],f=Object.keys(m);f[0]!=="0"&&(f.unshift("0"),m[0]=[]);let y=f.length-1;for(h=0;h<f.length;){let v=f[h],M=parseInt(v),k=h<y?parseInt(f[h+1]):this._samplesPerQuantum;i.push({range:[M,k],events:m[v]}),h++}return i}_processEvent(p){switch(p.type){case"wam-automation":this._setParameterValue(p.data,!0);break;case"wam-transport":this._onTransport(p.data);break;case"wam-midi":this._onMidi(p.data);break;case"wam-sysex":this._onSysex(p.data);break;case"wam-mpe":this._onMpe(p.data);break;case"wam-osc":this._onOsc(p.data);break;default:break}}_process(p,g,x,m,h){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},wa=fa,tt=yt(),at=_t(),Et=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await Se(r,yt,a),await Se(r,_t,a),await Se(r,la,a),await Se(r,ua,a),await Se(r,ha,a),await Se(r,ma,a),await Se(r,wa,a)}constructor(e,a){let{audioContext:r,groupId:s,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:s,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let s=e[a],t="add/event",n=this._generateMessageId(),o=!1;new Promise((l,c)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{o||c()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(l=>{o=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(l=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:s,eventSab:t}=a;if(r){let{id:n,content:o}=a,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=at.getStorageForEventCapacity(tt,n),this._audioToMainEventSab=at.getStorageForEventCapacity(tt,n),this._eventWriter=new at(tt,this._mainToAudioEventSab,o),this._eventReader=new at(tt,this._audioToMainEventSab,o);let l="initialize/eventSab",c=this._generateMessageId();new Promise((d,u)=>{this._pendingResponses[c]=d,this.port.postMessage({id:c,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(p=>{this._onEvent(p)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var X=e=>Math.max(0,Math.min(1,e)),le=(e,a,r)=>e<a?a:e>r?r:e;function Pe(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function Be(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>r===0?l:Math.pow(l,Math.pow(1.5,-r));if(s===0&&t===1)return X(n(a));let o=(a-s)/(t-s||1);return X(n(Number.isFinite(o)?o:0))}function rt(e,a){let r=X(a),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=u=>s===0?u:Math.pow(u,Math.pow(1.5,s)),l=t===0&&n===1?o(r):o(r)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=l;return c>0&&(d=t+Math.round((l-t)/c)*c),le(d,t,n)}function Mt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-c)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let l=a.toFixed(o);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function Bt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function lt(e){let a=document.createElement("span");return a.textContent=e,a}var Te=`
.pp-wgk {
  --wgk-ink: #fbf7ff;
  --wgk-ink-soft: #e0cff7;
  --wgk-line: rgba(255, 255, 255, 0.34);
  --wgk-inset: rgba(24, 8, 52, 0.32);
  --wgk-value-bg: rgba(20, 6, 44, 0.55);
  --wgk-accent: #5ce1e6;
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  padding: 15px 13px 13px;
  border-radius: 16px;
  border: 1px solid var(--wgk-line);
  color: var(--wgk-ink);
  font-family: "Space Grotesk", "Segoe UI", system-ui, sans-serif;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 0 rgba(0, 0, 0, 0.45), 0 10px 24px rgba(0, 0, 0, 0.4);
  overflow: hidden;
  box-sizing: border-box;
}
.pp-wgk *, .pp-wgk *::before, .pp-wgk *::after { box-sizing: border-box; }
.pp-wgk::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: linear-gradient(118deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.035) 16%, transparent 34%, rgba(255,255,255,0.025) 68%, transparent 82%);
  opacity: 0.7;
}
.pp-wgk--obsidian {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.014) 0 1px, rgba(0,0,0,0.06) 1px 2px, transparent 2px 4px),
    radial-gradient(120% 90% at 18% 0%, rgba(52, 78, 98, 0.24), transparent 55%),
    linear-gradient(155deg, #161b22 0%, #080a0e 46%, #10141b 78%, #06080b 100%);
  --wgk-line: rgba(255,255,255,0.09);
}
.pp-wgk--black {
  background:
    repeating-linear-gradient(0deg, rgba(255,255,255,0.012) 0 1px, rgba(0,0,0,0.07) 1px 3px),
    radial-gradient(130% 90% at 20% 0%, rgba(88, 96, 110, 0.16), transparent 50%),
    linear-gradient(160deg, #17191d 0%, #090a0c 52%, #101216 100%);
  --wgk-line: rgba(255,255,255,0.08);
}
.pp-wgk--aluminum {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.24) 0 1px, rgba(0,0,0,0.045) 1px 2px, rgba(255,255,255,0.08) 2px 3px),
    repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, rgba(0,0,0,0.025) 1px 3px),
    linear-gradient(180deg, #f0ede4 0%, #d6d2c6 27%, #bdb8aa 54%, #9f9a8c 81%, #8c887c 100%);
  --wgk-ink: #24231f;
  --wgk-ink-soft: #4f4a40;
  --wgk-line: rgba(40, 36, 28, 0.35);
  --wgk-inset: rgba(40, 36, 28, 0.16);
  --wgk-value-bg: rgba(28, 25, 20, 0.86);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.85), inset 0 -2px 4px rgba(0,0,0,0.3), 0 10px 24px rgba(0,0,0,0.4);
}
.pp-wgk--silver {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.26) 0 1px, rgba(0,0,0,0.05) 1px 2px, rgba(255,255,255,0.09) 2px 4px),
    linear-gradient(180deg, #eceff3 0%, #cdd2da 30%, #aeb5c0 61%, #8d95a2 86%, #7b8390 100%);
  --wgk-ink: #0f1c33;
  --wgk-ink-soft: #3d4d68;
  --wgk-line: rgba(12, 25, 48, 0.28);
  --wgk-inset: rgba(8, 20, 42, 0.14);
  --wgk-value-bg: rgba(9, 19, 39, 0.88);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -2px 4px rgba(0,0,0,0.32), 0 10px 24px rgba(0,0,0,0.42);
}
.pp-wgk--slate {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.05) 1px 3px),
    linear-gradient(180deg, #2b333e 0%, #1a2029 40%, #10151c 100%);
  --wgk-line: rgba(255,255,255,0.09);
}
.pp-wgk--purple {
  background:
    radial-gradient(120% 100% at 15% 0%, rgba(124, 58, 237, 0.26), transparent 54%),
    radial-gradient(100% 85% at 92% 10%, rgba(34, 211, 238, 0.14), transparent 58%),
    linear-gradient(155deg, #211636 0%, #0e0a18 48%, #171126 100%);
  --wgk-line: rgba(196, 181, 253, 0.2);
}
.pp-wgk--glass {
  background:
    radial-gradient(100% 85% at 50% 0%, rgba(76, 29, 149, 0.22), transparent 62%),
    linear-gradient(180deg, rgba(15, 18, 30, 0.7), rgba(4, 6, 12, 0.92));
  --wgk-line: rgba(167, 139, 250, 0.2);
}
.pp-wgk--console {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, rgba(0,0,0,0.05) 1px 2px, transparent 2px 4px),
    linear-gradient(180deg, #34312c 0%, #211f1c 34%, #171614 100%);
  --wgk-line: rgba(255,255,255,0.1);
}
.pp-wgk--borderless {
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  overflow: visible;
}
.pp-wgk--borderless::before { display: none; }
.pp-wgk--borderless .pp-wgk-screw { display: none; }
.pp-wgk-screw {
  position: absolute;
  z-index: 3;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f1eee6, #8c8a82 52%, #3d3a35);
  box-shadow: inset 0 1px 1px rgba(255,255,255,0.65), 0 1px 2px rgba(0,0,0,0.55);
  pointer-events: none;
  opacity: 0.85;
}
.pp-wgk-screw::after {
  content: "";
  position: absolute;
  left: 1px;
  right: 1px;
  top: 3.4px;
  height: 1.2px;
  background: rgba(25, 24, 22, 0.7);
  transform: rotate(-28deg);
}
.pp-wgk-screw--tl { top: 6px; left: 6px; }
.pp-wgk-screw--tr { top: 6px; right: 6px; }
.pp-wgk-screw--bl { bottom: 6px; left: 6px; }
.pp-wgk-screw--br { bottom: 6px; right: 6px; }
.pp-wgk-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 3px 10px;
  min-width: 0;
}
.pp-wgk-title-wrap { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 130px; }
.pp-wgk-kicker { font-size: 7.5px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: var(--wgk-ink-soft); line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pp-wgk-title { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-size: 21px; font-weight: 700; letter-spacing: 0.04em; line-height: 1.1; color: var(--wgk-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-wgk-title-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--wgk-accent); box-shadow: 0 0 10px var(--wgk-accent); }
.pp-wgk-subtitle { flex: 0 1 auto; max-width: 100%; font-size: 8px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--wgk-accent); text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.4; }
.pp-wgk-tagline { margin-top: -3px; font-size: 9px; line-height: 1.35; color: var(--wgk-ink-soft); }
.pp-wgk-body { display: flex; flex-direction: column; gap: 9px; min-width: 0; }
.pp-wgk-section { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 8px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: var(--wgk-ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-wgk-section::after { content: ""; flex: 1 1 auto; min-width: 12px; height: 1px; background: linear-gradient(90deg, var(--wgk-line), transparent); }
.pp-wgk-panel { min-width: 0; padding: 8px; border-radius: 11px; border: 1px solid var(--wgk-line); background: var(--wgk-inset); box-shadow: inset 0 1px 0 rgba(255,255,255,0.05); }
.pp-wgk-panel--navy { border-color: rgba(56, 189, 248, 0.3); background: radial-gradient(120% 120% at 20% 0%, #172b4d 0%, #0a162b 54%, #050c19 100%); color: #e2edff; box-shadow: inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -2px 6px rgba(0,0,0,0.55), 0 3px 8px rgba(0,0,0,0.35); }
.pp-wgk-grid { display: grid; grid-template-columns: repeat(var(--wgk-cols, 2), minmax(0, 1fr)); gap: var(--wgk-gap, 8px); align-items: start; min-width: 0; }
@media (max-width: 330px) {
  .pp-wgk-grid[data-narrow="true"] { grid-template-columns: repeat(var(--wgk-narrow, 1), minmax(0, 1fr)); }
}
.pp-wgk-knob { display: flex; flex-direction: column; align-items: center; gap: 3px; width: 100%; min-width: 0; user-select: none; -webkit-user-select: none; }
.pp-wgk-knob-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--wgk-ink-soft); line-height: 1.25; }
.pp-wgk-knob-stage { position: relative; width: 100%; max-width: var(--wgk-knob-size, 72px); aspect-ratio: 1 / 1; border-radius: 50%; touch-action: none; cursor: ns-resize; outline: none; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.35)); --wgk-pulse: 0; --wgk-spring: 0; }
.pp-wgk-knob-stage:focus-visible { box-shadow: 0 0 0 2px var(--wgk-accent), 0 0 12px var(--wgk-accent); }
.pp-wgk-knob-stage.is-hot { filter: drop-shadow(0 3px 4px rgba(0,0,0,0.35)) drop-shadow(0 0 calc(5px + var(--wgk-pulse, 0) * 13px) color-mix(in srgb, var(--wgk-accent) 72%, transparent)); }
.pp-wgk-knob-aura { position: absolute; inset: -9%; z-index: 0; border-radius: 50%; pointer-events: none; background: radial-gradient(circle, color-mix(in srgb, var(--wgk-accent) 72%, transparent) 0%, color-mix(in srgb, var(--wgk-accent) 34%, transparent) 42%, transparent 70%); opacity: calc(0.13 + var(--wgk-pulse, 0) * 0.72); transform: scale(calc(0.9 + var(--wgk-spring, 0) * 0.24)); filter: blur(5px); }
.pp-wgk-knob-svg { position: relative; z-index: 1; display: block; width: 100%; height: 100%; overflow: visible; }
.pp-wgk-knob-value { max-width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 5px; border-radius: 4px; background: var(--wgk-value-bg); color: var(--wgk-accent); font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 8.5px; font-weight: 700; line-height: 1.4; text-align: center; box-shadow: inset 0 1px 2px rgba(0,0,0,0.45); }
.pp-wgk-fader { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 100%; min-width: 0; user-select: none; -webkit-user-select: none; }
.pp-wgk-fader-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 8.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--wgk-ink-soft); line-height: 1.25; }
.pp-wgk-fader-stage { position: relative; width: 46px; max-width: 100%; height: var(--wgk-fader-h, 160px); border-radius: 12px; border: 1px solid var(--wgk-line); background: linear-gradient(90deg, rgba(0,0,0,0.35), rgba(255,255,255,0.04) 50%, rgba(0,0,0,0.35)); box-shadow: inset 0 2px 6px rgba(0,0,0,0.55); touch-action: none; cursor: ns-resize; outline: none; }
.pp-wgk-fader-stage:focus-visible { box-shadow: 0 0 0 2px var(--wgk-accent), inset 0 2px 6px rgba(0,0,0,0.55); }
.pp-wgk-fader-slot { position: absolute; left: 50%; top: 12px; bottom: 12px; width: 5px; margin-left: -2.5px; border-radius: 3px; background: #06080c; box-shadow: inset 0 1px 3px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.08); overflow: hidden; }
.pp-wgk-fader-fill { position: absolute; left: 0; right: 0; bottom: 0; height: 50%; border-radius: 3px; background: linear-gradient(0deg, var(--wgk-accent), color-mix(in srgb, var(--wgk-accent) 38%, #0b1220)); box-shadow: 0 0 10px var(--wgk-accent); opacity: 0.85; }
.pp-wgk-fader-ticks { position: absolute; inset: 10px 4px; pointer-events: none; background: repeating-linear-gradient(0deg, transparent 0 14px, var(--wgk-line) 14px 15px); opacity: 0.55; }
.pp-wgk-fader-thumb { position: absolute; left: 50%; width: 36px; height: 22px; margin-left: -18px; margin-bottom: -11px; bottom: 50%; border-radius: 6px; border: 1px solid rgba(255,255,255,0.28); background: linear-gradient(180deg, #f0f3f7 0%, #a9b1bc 38%, #4d5663 46%, #2a3039 62%, #6a7480 100%); box-shadow: 0 3px 7px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.65); pointer-events: none; }
.pp-wgk-fader-thumb::after { content: ""; position: absolute; left: 7px; right: 7px; top: 10px; height: 2px; border-radius: 1px; background: var(--wgk-accent); box-shadow: 0 0 7px var(--wgk-accent); }
.pp-wgk-fader-value { max-width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 5px; border-radius: 4px; background: var(--wgk-value-bg); color: var(--wgk-accent); font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 8.5px; font-weight: 700; line-height: 1.4; text-align: center; }
.pp-wgk-switch { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.pp-wgk-switch-label { font-size: 8px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: var(--wgk-ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pp-wgk-switch-btn { display: flex; align-items: center; justify-content: space-between; gap: 7px; width: 100%; min-width: 0; min-height: 38px; padding: 5px 8px; border-radius: 9px; border: 1px solid var(--wgk-line); background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(0,0,0,0.24)); color: var(--wgk-ink); font-family: inherit; cursor: pointer; touch-action: manipulation; box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 4px rgba(0,0,0,0.28); }
.pp-wgk-switch-btn:focus-visible { outline: 2px solid var(--wgk-accent); outline-offset: 2px; }
.pp-wgk-switch-rail { position: relative; flex: none; width: 40px; height: 21px; border-radius: 999px; background: linear-gradient(180deg, #10141b, #262d38); box-shadow: inset 0 2px 4px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.12); transition: background 140ms ease, box-shadow 140ms ease; }
.pp-wgk-switch-knob { position: absolute; top: 2px; left: 2px; width: 17px; height: 17px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffffff, #b6bdc8 55%, #535c69); box-shadow: 0 2px 4px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.8); transition: transform 140ms ease; }
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-knob { transform: translateX(19px); }
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-rail { background: color-mix(in srgb, var(--wgk-accent) 55%, #0a1320); box-shadow: inset 0 2px 4px rgba(0,0,0,0.45), 0 0 9px color-mix(in srgb, var(--wgk-accent) 48%, transparent); }
.pp-wgk-switch-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: right; font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--wgk-ink); }
.pp-wgk-btns { display: grid; grid-template-columns: repeat(var(--wgk-btn-cols, 2), minmax(0, 1fr)); gap: 4px; min-width: 0; }
.pp-wgk-btn { min-width: 0; min-height: 34px; padding: 0 4px; border-radius: 8px; border: 1px solid var(--wgk-line); background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(0,0,0,0.2)); color: var(--wgk-ink-soft); font-family: inherit; font-size: 9px; font-weight: 700; letter-spacing: 0.04em; cursor: pointer; touch-action: manipulation; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: inset 0 1px 0 rgba(255,255,255,0.09), 0 2px 4px rgba(0,0,0,0.24); }
.pp-wgk-btn:focus-visible { outline: 2px solid var(--wgk-accent); outline-offset: 1px; }
.pp-wgk-btns--pill .pp-wgk-btn { border-radius: 999px; }
.pp-wgk-btns--key .pp-wgk-btn { min-height: 31px; border-radius: 6px; font-family: "JetBrains Mono", ui-monospace, monospace; }
.pp-wgk-btns--push .pp-wgk-btn { min-height: 41px; border-radius: 5px; padding: 0 2px; font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; letter-spacing: 0.02em; border-color: rgba(255,255,255,0.16); background: linear-gradient(180deg, #3a3f47 0%, #1c2026 45%, #0d0f12 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), 0 3px 5px rgba(0,0,0,0.55); }
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] { background: linear-gradient(180deg, color-mix(in srgb, var(--wgk-accent) 72%, #fff 8%), color-mix(in srgb, var(--wgk-accent) 52%, #000 25%)); border-color: var(--wgk-accent); color: #061018; box-shadow: inset 0 1px 0 rgba(255,255,255,0.55), 0 0 12px color-mix(in srgb, var(--wgk-accent) 55%, transparent); }
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] span { color: #061018; }
.pp-wgk-ledmeter { position: relative; display: inline-flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
.pp-wgk-reactive-wrap { position: relative; display: block; width: 100%; min-width: 0; line-height: 0; }
.pp-wgk-reactive-trail { position: absolute !important; inset: 0; width: 100% !important; height: 100% !important; pointer-events: none; mix-blend-mode: screen; background: transparent !important; border: 0 !important; box-shadow: none !important; border-radius: inherit; opacity: calc(0.46 + var(--wgk-peak, 0) * 0.3); }
.pp-wgk--live .pp-wgk-title-dot { animation: pp-wgk-dot-breathe 1.2s ease-in-out infinite; }
@keyframes pp-wgk-dot-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.35); } }
.pp-wgk-ledmeter-label { font-size: 7.5px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--wgk-ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.pp-wgk-ledmeter-track { display: flex; gap: 2px; padding: 3px; border-radius: 5px; border: 1px solid var(--wgk-line); background: rgba(0,0,0,0.46); box-shadow: inset 0 2px 5px rgba(0,0,0,0.7); }
.pp-wgk-ledmeter--vertical .pp-wgk-ledmeter-track { flex-direction: column-reverse; width: var(--wgk-led-w, 18px); }
.pp-wgk-ledmeter--vertical .pp-wgk-led { width: 100%; height: 4px; border-radius: 1px; }
.pp-wgk-ledmeter--horizontal .pp-wgk-ledmeter-track { flex-direction: row; height: var(--wgk-led-h, 14px); }
.pp-wgk-ledmeter--horizontal .pp-wgk-led { flex: 1 1 0; min-width: 2px; height: 100%; border-radius: 1px; }

/* ---- Purple Frutiger Aero skin: frosted amethyst faceplates ---- */
.pp-wgk.pp-wgk--obsidian:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--black:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--aluminum:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--silver:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--slate:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--glass:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--purple:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--console:not(.pp-wgk--borderless) {
  --wgk-ink: #fbf7ff;
  --wgk-ink-soft: #e0cff7;
  --wgk-line: rgba(255, 255, 255, 0.38);
  --wgk-inset: rgba(24, 8, 52, 0.34);
  --wgk-value-bg: rgba(18, 5, 40, 0.6);
  background:
    radial-gradient(120% 90% at 14% 0%, rgba(92, 225, 230, 0.24), transparent 52%),
    radial-gradient(110% 90% at 92% 8%, rgba(255, 110, 199, 0.22), transparent 54%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.06) 38%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(160deg, #5a2aa0 0%, #3b1869 48%, #240f4a 100%) !important;
  border: 1px solid rgba(255, 255, 255, 0.48) !important;
  color: var(--wgk-ink) !important;
  box-shadow:
    0 16px 36px rgba(12, 2, 30, 0.5),
    0 0 26px rgba(199, 125, 255, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.62),
    inset 0 -2px 10px rgba(20, 5, 44, 0.35) !important;
}
.pp-wgk::before {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.08) 24%, transparent 46%),
    radial-gradient(120% 80% at 14% 0%, rgba(92, 225, 230, 0.2), transparent 55%) !important;
  opacity: 1;
}
.pp-wgk-screw {
  background: radial-gradient(circle at 35% 30%, #ffffff, #d9b8ff 52%, #7c3aed);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 0 8px rgba(199, 125, 255, 0.7), 0 1px 2px rgba(14, 3, 34, 0.55);
  opacity: 0.95;
}
.pp-wgk-screw::after { background: rgba(60, 24, 120, 0.65); }
.pp-wgk-kicker { color: #a9f4f7; text-shadow: 0 0 10px rgba(92, 225, 230, 0.6); }
.pp-wgk-title { color: #ffffff; text-shadow: 0 1px 12px rgba(199, 125, 255, 0.65); }
.pp-wgk-title-dot { width: 9px; height: 9px; box-shadow: 0 0 10px var(--wgk-accent), 0 0 22px rgba(199, 125, 255, 0.85); }
.pp-wgk-subtitle { color: #a9f4f7; text-shadow: 0 0 10px rgba(92, 225, 230, 0.55); }
.pp-wgk-tagline { color: #ecdfff; }
.pp-wgk-section { color: #d6c3f5; }
.pp-wgk-section::after { background: linear-gradient(90deg, rgba(92, 225, 230, 0.6), rgba(199, 125, 255, 0.3), transparent); }
.pp-wgk-panel,
.pp-wgk-panel--navy {
  border: 1px solid rgba(255, 255, 255, 0.34);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.04) 60%, rgba(255, 255, 255, 0.02) 100%),
    radial-gradient(120% 110% at 18% 0%, rgba(92, 225, 230, 0.22), transparent 56%),
    rgba(28, 10, 60, 0.5);
  color: #fbf7ff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -2px 6px rgba(14, 3, 34, 0.35), 0 4px 10px rgba(14, 3, 34, 0.25);
}
.pp-wgk-knob-label,
.pp-wgk-fader-label,
.pp-wgk-switch-label,
.pp-wgk-ledmeter-label { color: #ecdfff; text-shadow: 0 1px 4px rgba(20, 5, 44, 0.55); }
.pp-wgk-knob-stage { filter: drop-shadow(0 4px 6px rgba(10, 2, 28, 0.5)); }
.pp-wgk-knob-stage.is-hot { filter: drop-shadow(0 4px 6px rgba(10, 2, 28, 0.5)) drop-shadow(0 0 calc(6px + var(--wgk-pulse, 0) * 14px) color-mix(in srgb, var(--wgk-accent) 80%, transparent)); }
.pp-wgk-knob-value,
.pp-wgk-fader-value {
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  padding: 1px 7px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04) 50%, rgba(255, 255, 255, 0.02)), rgba(18, 5, 40, 0.62);
  color: #a9f4f7;
  text-shadow: 0 0 8px rgba(92, 225, 230, 0.65);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 2px 6px rgba(10, 2, 28, 0.35);
}
.pp-wgk-fader-stage {
  border: 1px solid rgba(255, 255, 255, 0.36);
  border-radius: 14px;
  background:
    linear-gradient(90deg, rgba(16, 5, 38, 0.72), rgba(104, 54, 178, 0.55) 50%, rgba(16, 5, 38, 0.72));
  box-shadow: inset 0 2px 7px rgba(8, 1, 24, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 6px 14px rgba(12, 2, 30, 0.35);
}
.pp-wgk-fader-slot {
  width: 7px;
  margin-left: -3.5px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(8, 1, 24, 0.85), rgba(30, 10, 66, 0.75));
  box-shadow: inset 0 1px 4px rgba(4, 0, 16, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.16);
}
.pp-wgk-fader-fill {
  border-radius: 999px;
  background: linear-gradient(0deg, var(--wgk-accent), #c77dff 55%, #ff6ec7 100%);
  box-shadow: 0 0 12px var(--wgk-accent), 0 0 20px rgba(199, 125, 255, 0.55);
  opacity: 1;
}
.pp-wgk-fader-ticks { opacity: 0.4; }
.pp-wgk-fader-thumb {
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  background: linear-gradient(180deg, #ffffff 0%, #f3e6ff 30%, #c79bff 46%, #7c3aed 54%, #a877ff 100%);
  box-shadow: 0 4px 12px rgba(14, 3, 34, 0.55), 0 0 16px rgba(199, 125, 255, 0.7), inset 0 2px 0 rgba(255, 255, 255, 0.95), inset 0 -4px 6px rgba(70, 25, 130, 0.6);
}
.pp-wgk-fader-thumb::after {
  top: 9px;
  height: 3px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 0 9px var(--wgk-accent), 0 0 16px rgba(92, 225, 230, 0.8);
}
.pp-wgk-switch-btn {
  border: 1px solid rgba(255, 255, 255, 0.42);
  border-radius: 999px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.08) 48%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(180deg, rgba(120, 68, 196, 0.6), rgba(60, 26, 122, 0.62));
  color: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55), 0 4px 10px rgba(14, 3, 34, 0.32);
}
.pp-wgk-switch-rail {
  background: linear-gradient(180deg, rgba(10, 2, 28, 0.8), rgba(60, 26, 122, 0.7));
  box-shadow: inset 0 2px 4px rgba(4, 0, 16, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.24);
}
.pp-wgk-switch-knob {
  background: radial-gradient(circle at 35% 30%, #ffffff, #f0e2ff 55%, #c77dff);
  box-shadow: 0 2px 5px rgba(14, 3, 34, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.95);
}
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-rail {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0.02)),
    linear-gradient(180deg, #8b5cf6, #3fc8d8);
  box-shadow: inset 0 2px 4px rgba(14, 3, 34, 0.4), 0 0 14px rgba(92, 225, 230, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.45);
}
.pp-wgk-btn {
  position: relative;
  overflow: hidden;
  border-radius: 999px !important;
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.1) 46%, rgba(255, 255, 255, 0.04) 100%),
    linear-gradient(180deg, rgba(130, 76, 204, 0.64), rgba(64, 28, 128, 0.66));
  color: #fbf7ff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.58), 0 4px 10px rgba(14, 3, 34, 0.3);
}
.pp-wgk-btn:hover {
  filter: brightness(1.14);
  border-color: rgba(255, 255, 255, 0.78);
  box-shadow: 0 0 16px rgba(199, 125, 255, 0.45), 0 0 10px rgba(92, 225, 230, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.75);
}
.pp-wgk-btns--push .pp-wgk-btn {
  border-radius: 12px !important;
  border-color: rgba(255, 255, 255, 0.46);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.12) 44%, rgba(255, 255, 255, 0.04) 54%, rgba(255, 255, 255, 0.12) 100%),
    linear-gradient(180deg, #8b5cf6 0%, #5b21b6 55%, #3b1869 100%);
  color: #ffffff;
  box-shadow: 0 5px 12px rgba(14, 3, 34, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 -3px 6px rgba(24, 6, 52, 0.45);
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.16) 44%, rgba(255, 255, 255, 0.05) 54%, rgba(255, 255, 255, 0.16) 100%),
    linear-gradient(180deg, #c77dff 0%, #7c3aed 46%, #3fc8d8 100%);
  border-color: rgba(255, 255, 255, 0.85);
  color: #ffffff;
  box-shadow: 0 0 18px rgba(92, 225, 230, 0.6), 0 0 26px rgba(199, 125, 255, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] span { color: #ffffff; }
.pp-wgk-ledmeter-track {
  border: 1px solid rgba(255, 255, 255, 0.34);
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(14, 4, 34, 0.72), rgba(48, 20, 94, 0.55));
  box-shadow: inset 0 2px 5px rgba(6, 1, 18, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.pp-wgk-ledmeter--vertical .pp-wgk-led,
.pp-wgk-ledmeter--horizontal .pp-wgk-led { border-radius: 999px; }
.pp-wgk-reactive-trail { mix-blend-mode: screen; opacity: calc(0.55 + var(--wgk-peak, 0) * 0.3); }

/* ---- Built-in plugin preset bar (Purple Frutiger Aero) ---- */
.pp-wgk-presetbar {
  flex: 1 0 100%;
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  padding: 4px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.08) 46%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(180deg, rgba(92, 225, 230, 0.22), rgba(59, 24, 105, 0.6));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 4px 12px rgba(10, 2, 28, 0.35);
}
.pp-wgk-presetbar[hidden] { display: none; }
.pp-wgk-preset-arrow {
  flex: none;
  width: 27px;
  height: 27px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.62);
  background:
    radial-gradient(circle at 35% 26%, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.18) 38%, transparent 60%),
    linear-gradient(180deg, rgba(199, 125, 255, 0.92), rgba(92, 60, 168, 0.92) 52%, rgba(46, 18, 96, 0.95));
  color: #ffffff;
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  text-shadow: 0 1px 3px rgba(20, 5, 44, 0.7);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.78), 0 2px 6px rgba(10, 2, 28, 0.42);
}
.pp-wgk-preset-arrow:hover,
.pp-wgk-preset-save:hover,
.pp-wgk-preset-confirm:hover,
.pp-wgk-preset-cancel:hover { filter: brightness(1.14); }
.pp-wgk-preset-arrow:focus-visible,
.pp-wgk-preset-save:focus-visible,
.pp-wgk-preset-confirm:focus-visible,
.pp-wgk-preset-cancel:focus-visible,
.pp-wgk-preset-select:focus-visible { outline: 2px solid var(--wgk-accent); outline-offset: 1px; }
.pp-wgk-preset-pick { position: relative; flex: 1 1 auto; min-width: 0; display: flex; align-items: center; }
.pp-wgk-preset-select {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  min-width: 0;
  height: 27px;
  padding: 0 22px 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0.05) 52%, rgba(255, 255, 255, 0.02)),
    rgba(18, 5, 40, 0.62);
  color: #a9f4f7;
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-overflow: ellipsis;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 -1px 2px rgba(8, 1, 24, 0.4);
  text-shadow: 0 0 8px rgba(92, 225, 230, 0.55);
}
.pp-wgk-preset-select option,
.pp-wgk-preset-select optgroup { background: #2a1150; color: #fbf7ff; font-weight: 600; }
.pp-wgk-preset-pick::after {
  content: "\\25BE";
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  font-size: 9px;
  color: #e9d5ff;
  text-shadow: 0 0 6px rgba(199, 125, 255, 0.8);
}
.pp-wgk-preset-save {
  flex: none;
  height: 27px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.1) 48%, rgba(255, 255, 255, 0.03)),
    linear-gradient(180deg, #ff8fd6 0%, #d946ef 46%, #7c3aed 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  text-shadow: 0 1px 3px rgba(70, 15, 100, 0.6);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 3px 8px rgba(14, 3, 34, 0.4), 0 0 12px rgba(255, 110, 199, 0.32);
}
.pp-wgk-preset-save[data-state="saved"] { filter: brightness(1.22); }
.pp-wgk-preset-form { flex: 1 0 100%; display: flex; align-items: center; gap: 5px; min-width: 0; }
.pp-wgk-preset-form[hidden] { display: none; }
.pp-wgk-preset-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 27px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background: rgba(18, 5, 40, 0.68);
  color: #ffffff;
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  outline: none;
  box-shadow: inset 0 2px 4px rgba(8, 1, 24, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.pp-wgk-preset-input::placeholder { color: rgba(224, 207, 247, 0.6); }
.pp-wgk-preset-input:focus-visible { border-color: var(--wgk-accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--wgk-accent) 45%, transparent), inset 0 2px 4px rgba(8, 1, 24, 0.5); }
.pp-wgk-preset-confirm,
.pp-wgk-preset-cancel {
  flex: none;
  height: 27px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  color: #ffffff;
  cursor: pointer;
  touch-action: manipulation;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.05)),
    linear-gradient(180deg, rgba(130, 76, 204, 0.8), rgba(64, 28, 128, 0.85));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 2px 6px rgba(10, 2, 28, 0.4);
}
.pp-wgk-preset-confirm {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.08)),
    linear-gradient(180deg, #8b5cf6, #3fc8d8);
  border-color: rgba(255, 255, 255, 0.7);
}
@media (max-width: 330px) {
  .pp-wgk-preset-save { padding: 0 8px; }
}

/* ---- FL Studio skin: graphite faceplates, tangerine and lime LEDs ---- */
.pp-wgk { --wgk-accent: #FF8800 !important; --wgk-lime: #4ADE80; }
.pp-wgk input[type="range"] { accent-color: #FF8800; }
.pp-wgk.pp-wgk--obsidian:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--black:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--aluminum:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--silver:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--slate:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--glass:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--purple:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--console:not(.pp-wgk--borderless) {
  --wgk-ink: #E3E8EC;
  --wgk-ink-soft: #9AA5AE;
  --wgk-line: #111315;
  --wgk-inset: #1F2326;
  --wgk-value-bg: #15181A;
  border-radius: 3px !important;
  background: linear-gradient(180deg, #30363B 0%, #262B2F 44%, #23272B 46%, #1C2023 100%) !important;
  border: 1px solid #111315 !important;
  color: var(--wgk-ink) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 0 rgba(0, 0, 0, 0.55), 0 8px 20px rgba(0, 0, 0, 0.45) !important;
}
.pp-wgk .pp-wgk-body canvas,
.pp-wgk canvas {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: #0B0D0E !important;
  box-shadow: inset 0 2px 7px rgba(0, 0, 0, 0.8), 0 1px 0 rgba(255, 255, 255, 0.05) !important;
}
.pp-wgk .pp-wgk-reactive-wrap {
  border-radius: 3px;
  overflow: hidden;
}
.pp-wgk canvas.pp-wgk-reactive-trail {
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}
.pp-wgk::before { background: none !important; opacity: 0 !important; }
.pp-wgk-screw { display: none !important; }
.pp-wgk-kicker { color: #FFB259 !important; text-shadow: none !important; letter-spacing: 0.16em; }
.pp-wgk-title { color: #F2F5F7 !important; text-shadow: none !important; }
.pp-wgk-title-dot { width: 8px !important; height: 8px !important; background: #4ADE80 !important; box-shadow: 0 0 8px rgba(74, 222, 128, 0.75) !important; }
.pp-wgk-subtitle { color: #FFB259 !important; text-shadow: none !important; }
.pp-wgk-tagline { color: #9AA5AE !important; }
.pp-wgk-section { color: #A7B0B8 !important; text-shadow: none !important; }
.pp-wgk-section::after { background: linear-gradient(90deg, #3A4147, transparent) !important; }
.pp-wgk-panel,
.pp-wgk-panel--navy {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: #15181A !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.6) !important;
}
.pp-wgk-knob-label,
.pp-wgk-fader-label,
.pp-wgk-switch-label,
.pp-wgk-ledmeter-label { color: #A7B0B8 !important; text-shadow: none !important; }
.pp-wgk-knob-stage { filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5)) !important; }
.pp-wgk-knob-value,
.pp-wgk-fader-value {
  border: 1px solid #111315 !important;
  border-radius: 2px !important;
  background: #101214 !important;
  color: #4ADE80 !important;
  text-shadow: 0 0 6px rgba(74, 222, 128, 0.35) !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.pp-wgk-fader-stage {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: linear-gradient(90deg, #0B0D0E, #23282C 50%, #0B0D0E) !important;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.8) !important;
}
.pp-wgk-fader-slot {
  border-radius: 2px !important;
  background: #101214 !important;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.9) !important;
}
.pp-wgk-fader-fill {
  border-radius: 1px !important;
  background: linear-gradient(0deg, #FF8800, #FFB259) !important;
  box-shadow: none !important;
  opacity: 1 !important;
}
.pp-wgk-fader-ticks { opacity: 0.35 !important; }
.pp-wgk-fader-thumb {
  border-radius: 2px !important;
  border: 1px solid #0B0D0E !important;
  background: linear-gradient(180deg, #79828B 0%, #4C555D 44%, #2B3035 52%, #3A4148 100%) !important;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.3) !important;
}
.pp-wgk-fader-thumb::after {
  top: 50% !important;
  height: 2px !important;
  margin-top: -1px;
  border-radius: 1px !important;
  background: #FF8800 !important;
  box-shadow: 0 0 4px rgba(255, 136, 0, 0.7) !important;
}
.pp-wgk-switch-btn {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: linear-gradient(180deg, #3A4148, #2A2F34) !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
}
.pp-wgk-switch-rail {
  border-radius: 2px !important;
  background: #101214 !important;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.8) !important;
}
.pp-wgk-switch-knob {
  border-radius: 1px !important;
  background: radial-gradient(circle at 35% 30%, #ffffff, #b6bdc8 55%, #535c69) !important;
}
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-rail {
  background: #4ADE80 !important;
  box-shadow: 0 0 8px rgba(74, 222, 128, 0.6) !important;
}
.pp-wgk-btn {
  border-radius: 3px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #3E464D 0%, #32383E 50%, #2A2F34 100%) !important;
  color: #DDE3E8 !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.4) !important;
}
.pp-wgk-btn:hover {
  filter: brightness(1.12) !important;
  border-color: #111315 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
}
.pp-wgk-btns--push .pp-wgk-btn {
  border-radius: 2px !important;
  border-color: #111315 !important;
  background: linear-gradient(180deg, #3E464D 0%, #32383E 50%, #2A2F34 100%) !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.4) !important;
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] {
  background: linear-gradient(180deg, #FFA033 0%, #FF8800 55%, #E07400 100%) !important;
  border-color: #111315 !important;
  color: #1B1205 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 8px rgba(255, 136, 0, 0.45) !important;
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] span { color: #1B1205 !important; }
.pp-wgk-btns:not(.pp-wgk-btns--push) .pp-wgk-btn[aria-pressed="true"] {
  background: linear-gradient(180deg, #FFA033 0%, #FF8800 55%, #E07400 100%) !important;
  border-color: #111315 !important;
  color: #1B1205 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 8px rgba(255, 136, 0, 0.4) !important;
}
.pp-wgk-btns:not(.pp-wgk-btns--push) .pp-wgk-btn[aria-pressed="true"] span { color: #1B1205 !important; }
.pp-wgk-ledmeter-track {
  border: 1px solid #111315 !important;
  border-radius: 2px !important;
  background: #101214 !important;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.8) !important;
}
.pp-wgk-ledmeter--vertical .pp-wgk-led,
.pp-wgk-ledmeter--horizontal .pp-wgk-led { border-radius: 1px !important; }
.pp-wgk-presetbar {
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  padding: 3px 4px !important;
  background: linear-gradient(180deg, #2E3338 0%, #23272B 100%) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 1px 2px rgba(0, 0, 0, 0.45) !important;
}
.pp-wgk-preset-arrow {
  width: 25px !important;
  height: 25px !important;
  border-radius: 50% !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #3E454C, #2A2F34) !important;
  color: #FFB259 !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 1px 2px rgba(0, 0, 0, 0.45) !important;
}
.pp-wgk-preset-arrow:hover {
  background: linear-gradient(180deg, #FFA033, #E07400) !important;
  color: #1B1205 !important;
}
.pp-wgk-preset-select {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #171A1C, #101214) !important;
  color: #E3E8EC !important;
  padding: 0 22px 0 11px !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.75), 0 1px 0 rgba(255, 255, 255, 0.05) !important;
}
.pp-wgk-preset-select:focus-visible {
  outline: 2px solid #FF8800 !important;
  outline-offset: 1px;
}
.pp-wgk-preset-pick { border-radius: 999px; overflow: hidden; }
.pp-wgk-preset-select option,
.pp-wgk-preset-select optgroup { background: #282D32 !important; color: #E3E8EC !important; }
.pp-wgk-preset-pick::after { color: #FF8800 !important; text-shadow: none !important; }
.pp-wgk-preset-save {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #FFA033 0%, #FF8800 52%, #E07400 100%) !important;
  color: #1B1205 !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 8px rgba(255, 136, 0, 0.3) !important;
}
.pp-wgk-preset-input {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: #101214 !important;
  color: #ffffff !important;
  padding: 0 11px !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.pp-wgk-preset-input::placeholder { color: #7B868E !important; }
.pp-wgk-preset-confirm,
.pp-wgk-preset-cancel {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #3E464D, #2A2F34) !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
}
.pp-wgk-preset-confirm { background: linear-gradient(180deg, #FFA033, #E07400) !important; color: #1B1205 !important; }
`,St={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Re="#FF8800",Lt="#FFB259",st="#4ADE80",xa="#FF4D3D",ka="#FFC83D";function $e(e,a,r,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function Nt(e,a,r,s,t){let n=$e(e,a,r,s),o=$e(e,a,r,t),l=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${l} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function va(e,a,r,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=St[e]||St.obsidian,l=-135+X(t)*270,c=$e(50,50,39.6,l),d=$e(50,50,45.2,l),u=[];for(let p=0;p<=12;p++){let g=-135+270*p/12,x=p%2===0,m=$e(50,50,x?45.5:46.2,g),h=$e(50,50,x?49:48.2,g);u.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${h.x.toFixed(2)}" y2="${h.y.toFixed(2)}" stroke="rgba(210,218,224,${x?.7:.36})" stroke-width="${x?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${s}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${o[0]}"/>
        <stop offset="46%" stop-color="${o[1]}"/>
        <stop offset="100%" stop-color="${o[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${s}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${s}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${Re}"/>
        <stop offset="62%" stop-color="${Lt}"/>
        <stop offset="100%" stop-color="${st}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${Nt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${st}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${st}"/>
    </g>
  `,n}var ya="riffbox-studio",_a=3,pt="kv",nt=null;function Rt(){return nt||(nt=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=s=>{a||(a=!0,e(s))};try{let s=indexedDB.open(ya,_a);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>r(s.result),s.onerror=()=>r(null),s.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),nt)}function ft(e){return`pluginUserPresets:${e}`}function Tt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,s]of Object.entries(e)){let t=Number(s);r&&Number.isFinite(t)&&(a[r]=t)}return a}function Wt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${s}`,c=l,d=1;for(;r.has(c);)d+=1,c=`${l}-${d}`;r.add(c);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:c,name:o,createdAt:u,values:Tt(n.values)})}return a}function Dt(e){return`riffbox:${ft(e)}`}function ut(e){try{let a=window.localStorage.getItem(Dt(e));return a?Wt(JSON.parse(a)):[]}catch{return[]}}function it(e,a){try{return window.localStorage.setItem(Dt(e),JSON.stringify(a)),!0}catch{return!1}}async function Ea(e){let a=await Rt();return a?new Promise(r=>{try{let s=a.transaction(pt,"readonly").objectStore(pt).get(ft(e));s.onsuccess=()=>r(Wt(s.result)),s.onerror=()=>r(ut(e))}catch{r(ut(e))}}):ut(e)}async function Ma(e,a){let r=await Rt();return r?new Promise(s=>{try{let t=r.transaction(pt,"readwrite");t.objectStore(pt).put(JSON.parse(JSON.stringify(a)),ft(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(it(e,a)),t.onabort=()=>s(it(e,a))}catch{s(it(e,a))}}):it(e,a)}var Pt=new WeakMap,qe=null,At=0;function Sa(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=qe;return a&&!a.node?(a.node=e,Pt.set(e,a),qe=null,a):Pt.get(e)??null}function zt(e,a){if(!e)return;let r=Sa(e);r&&r.addControl(a)}function Pa(e){let a=[],r=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:Tt(s.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Aa(e,a,r){let s=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Pa(r.presets),n=[],o=[],l="__custom",c=!1,d=!1,u="",p=document.createElement("div");p.className="pp-wgk-presetbar",p.setAttribute("role","group"),p.setAttribute("aria-label","Plugin presets");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-prev",g.textContent="\u25C0",g.title="Previous preset",g.setAttribute("aria-label","Previous preset");let x=document.createElement("button");x.type="button",x.className="pp-wgk-preset-arrow pp-wgk-preset-next",x.textContent="\u25B6",x.title="Next preset",x.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let h=document.createElement("select");h.className="pp-wgk-preset-select",h.setAttribute("aria-label","Preset"),h.title="Choose a factory or user preset",m.appendChild(h);let i=document.createElement("button");i.type="button",i.className="pp-wgk-preset-save",i.textContent="+ Save",i.title="Save the current knob positions as a custom preset",i.setAttribute("aria-label","Save current settings as a custom preset"),p.append(g,m,x,i);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let y=document.createElement("input");y.type="text",y.className="pp-wgk-preset-input",y.maxLength=32,y.placeholder="Preset name",y.setAttribute("aria-label","New preset name"),y.autocomplete="off",y.spellcheck=!1;let v=document.createElement("button");v.type="submit",v.className="pp-wgk-preset-confirm",v.textContent="Save";let M=document.createElement("button");M.type="button",M.className="pp-wgk-preset-cancel",M.textContent="Cancel",f.append(y,v,M),a.append(p,f);let k=()=>[...t.map((P,E)=>({key:`f:${E}`,kind:"factory",name:P.name,values:P.values})),...n.map(P=>({key:`u:${P.id}`,kind:"user",name:P.name,values:P.values}))],_=()=>{let P=new Set,E=[];for(let V of o)P.has(V.paramId)||(P.add(V.paramId),E.push(V));return E},T=()=>{let P={};for(let E of _()){let V=E.getValue();Number.isFinite(V)&&(P[E.paramId]=V)}return P},A=(P,E)=>Object.prototype.hasOwnProperty.call(P,E.paramId)&&Number.isFinite(P[E.paramId])?P[E.paramId]:E.defaultValue,G=P=>{let E=_();if(E.length===0)return!1;for(let V of E){let O=V.getValue(),H=A(P.values,V);if(!Number.isFinite(O)||Math.abs(O-H)>Math.max(1e-4,Math.abs(H)*5e-4))return!1}return!0},N=()=>{let P=JSON.stringify([t.map(E=>E.name),n.map(E=>[E.id,E.name])]);if(P!==u){u=P,h.innerHTML="";let E=document.createElement("option");E.value="__custom",E.textContent="Custom",E.disabled=!0,h.appendChild(E);let V=document.createElement("optgroup");V.label="Factory Presets",t.forEach((H,Y)=>{let Ce=document.createElement("option");Ce.value=`f:${Y}`,Ce.textContent=H.name,V.appendChild(Ce)}),h.appendChild(V);let O=document.createElement("optgroup");if(O.label="User Saved Presets",n.length===0){let H=document.createElement("option");H.value="__none",H.textContent="No saved presets yet",H.disabled=!0,O.appendChild(H)}else n.forEach(H=>{let Y=document.createElement("option");Y.value=`u:${H.id}`,Y.textContent=H.name,O.appendChild(Y)});h.appendChild(O)}h.value=l,h.value!==l&&(h.value="__custom")},Z=()=>{if(d||c)return;let E=k().find(V=>G(V));l=E?E.key:"__custom",N()},S=(P,E,V)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:P,presetKind:E,values:{...V}}}))}catch{}},z=P=>{d=!0;try{let E=new Map;for(let V of _())E.set(V.paramId,A(P.values,V));for(let V of o){let O=E.get(V.paramId);if(O!==void 0)try{V.apply(O)}catch{}}}finally{d=!1}l=P.key,N(),S(P.name,P.kind,T())},K=P=>{let E=k();if(E.length===0)return;let V=E.findIndex(Y=>Y.key===l),O=V<0?P>0?0:E.length-1:(V+P+E.length)%E.length;z(E[O]);let H=h.value;h.value=H};g.addEventListener("click",()=>K(-1)),x.addEventListener("click",()=>K(1)),h.addEventListener("change",()=>{let P=k().find(E=>E.key===h.value);P?z(P):N()});let ye="",We=()=>{let P=k().find(V=>V.key===l),E=`My Preset ${n.length+1}`;P&&P.name.toLowerCase()!=="init"&&(E=`${P.name} Custom`),n.some(V=>V.name.toLowerCase()===E.toLowerCase())&&(E=`My Preset ${n.length+1}`),ye=E,y.value=E,f.hidden=!1,window.setTimeout(()=>{try{y.focus({preventScroll:!0}),y.select()}catch{}},0)},we=()=>{f.hidden=!0},De=(P,E)=>{i.textContent=P,i.dataset.state=E?"saved":"error",window.setTimeout(()=>{c||(i.textContent="+ Save",delete i.dataset.state)},1300)},_e=async()=>{let P=y.value.trim().slice(0,32)||ye||`My Preset ${n.length+1}`,E=T(),V=n.find(Y=>Y.name.toLowerCase()===P.toLowerCase()),O="";if(V)V.values=E,V.createdAt=Date.now(),O=`u:${V.id}`;else{At+=1;let Y=`p${Date.now().toString(36)}${At.toString(36)}`;n.push({id:Y,name:P,values:E,createdAt:Date.now()}),O=`u:${Y}`}let H=await Ma(s,n);c||(we(),l=O,N(),De(H?"Saved":"Save failed",H),S(P,"user",E))};i.addEventListener("click",()=>{if(!f.hidden){we();return}We()}),M.addEventListener("click",()=>{we();try{i.focus({preventScroll:!0})}catch{}}),y.addEventListener("keydown",P=>{P.key==="Escape"&&(P.preventDefault(),we())}),f.addEventListener("submit",P=>{P.preventDefault(),_e()});let re=()=>{window.setTimeout(Z,0)};e.addEventListener("pointerup",re),e.addEventListener("keyup",re),e.addEventListener("wheel",()=>window.setTimeout(Z,30),{passive:!0});let b={node:null,element:p,addControl:P=>{o.push(P)}};return qe=b,N(),(async()=>{let P=await Ea(s);if(c)return;n=P;let E=k();l.startsWith("u:")&&!E.some(V=>V.key===l)&&(l="__custom"),N(),Z()})(),{element:p,destroy:()=>{c=!0,qe===b&&(qe=null),e.removeEventListener("pointerup",re),e.removeEventListener("keyup",re)}}}function Ot(e){Pe("pp-wgk-base",Te);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let p=document.createElement("span");p.className=`pp-wgk-screw pp-wgk-screw--${u}`,a.appendChild(p)}let r=document.createElement("div");r.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),s.appendChild(t),r.appendChild(s),e.subtitle){let u=lt(e.subtitle);u.className="pp-wgk-subtitle",r.appendChild(u)}let l=Aa(a,r,e);a.appendChild(r);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,a.appendChild(c));let d=document.createElement("div");return d.className="pp-wgk-body",a.appendChild(d),{root:a,body:d,header:r,titleEl:t,taglineEl:c,presetBar:l.element}}function $t(e=2,a={}){Pe("pp-wgk-base",Te);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function Gt(e){Pe("pp-wgk-base",Te);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}function Ht(e=""){Pe("pp-wgk-base",Te);let a=document.createElement("div");return a.className=`pp-wgk-panel${e?` ${e}`:""}`,a}var gt=0;function Ca(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Va(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Ut(e,a,r,s={}){Pe("pp-wgk-base",Te),gt+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${gt}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||Re,o=s.size||70,l=s.cap||"obsidian",c=s.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":Lt),d=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${o}px`),u.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let S=lt(d.toUpperCase());S.className="pp-wgk-knob-label",S.title=d,u.appendChild(S)}let p=document.createElement("div");p.className="pp-wgk-knob-stage",p.tabIndex=0,p.setAttribute("role","slider"),p.setAttribute("aria-label",d);let g=Be(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),x=va(l,n,c,gt,g);p.appendChild(x),u.appendChild(p);let m=null;s.showValue!==!1&&(m=lt(""),m.className="pp-wgk-knob-value",u.appendChild(m));let h=x.querySelector(".pp-wgk-knob-arc"),i=x.querySelector(".pp-wgk-knob-arc-glow"),f=x.querySelector(".pp-wgk-knob-pointer"),y=document.createElement("span");y.className="pp-wgk-knob-aura",y.setAttribute("aria-hidden","true"),p.insertBefore(y,x),e&&Na(e,u,p,i,h,n);let v=Number(t.minValue),M=Number(t.maxValue),k=Number(t.defaultValue),_=rt(t,Be(t,Number.isFinite(r)?r:k)),T=()=>{let S=Be(t,_),z=-135+S*270;if(h&&i)if(S>.004){let K=Nt(50,50,41.5,-135,z);h.setAttribute("d",K),i.setAttribute("d",K),h.style.opacity="1",i.style.opacity="0.7"}else h.setAttribute("d",""),i.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${z.toFixed(2)} 50 50)`),m&&(m.textContent=Mt(t,_)),p.setAttribute("aria-valuemin",String(v)),p.setAttribute("aria-valuemax",String(M)),p.setAttribute("aria-valuenow",String(_)),p.setAttribute("aria-valuetext",Mt(t,_))},A=(S,z=!1)=>{if(!Number.isFinite(S))return;let K=rt(t,Be(t,S));if(!z&&Math.abs(K-_)<1e-12){T();return}_=K,T(),z&&(s.onInput?s.onInput(_):Bt(e,t.id,_),Va(u,t.id,_))},G=(S,z=!1)=>A(rt(t,X(S)),z),N=null;p.addEventListener("pointerdown",S=>{if(!(S.button!==void 0&&S.button!==0)){N={pointerId:S.pointerId,startY:S.clientY,startNorm:Be(t,_)};try{p.setPointerCapture(S.pointerId)}catch{}p.style.cursor="grabbing",p.focus({preventScroll:!0}),S.preventDefault()}}),p.addEventListener("pointermove",S=>{if(!N||N.pointerId!==S.pointerId)return;let z=S.shiftKey?480:150;G(N.startNorm+(N.startY-S.clientY)/z,!0)});let Z=S=>{!N||S&&N.pointerId!==S.pointerId||(N=null,p.style.cursor="ns-resize")};return p.addEventListener("pointerup",Z),p.addEventListener("pointercancel",Z),p.addEventListener("lostpointercapture",Z),p.addEventListener("wheel",S=>{S.preventDefault();let z=Be(t,_),K=(S.deltaY<0?1:-1)*(S.shiftKey?.008:.025);G(z+K,!0)},{passive:!1}),p.addEventListener("dblclick",()=>A(k,!0)),p.addEventListener("keydown",S=>{let z=Be(t,_);if(S.key==="ArrowUp"||S.key==="ArrowRight")z+=S.shiftKey?.1:.02;else if(S.key==="ArrowDown"||S.key==="ArrowLeft")z-=S.shiftKey?.1:.02;else if(S.key==="PageUp")z+=.1;else if(S.key==="PageDown")z-=.1;else if(S.key==="Home")z=0;else if(S.key==="End")z=1;else return;S.preventDefault(),G(z,!0)}),e&&zt(e,{paramId:t.id,getValue:()=>_,apply:S=>A(S,!0),defaultValue:k}),Ca(u,t.id,S=>A(S,!1)),T(),{el:u,info:t,getValue:()=>_,setValue:A,setFromCode:S=>{Number.isFinite(S)&&(_=rt(t,Be(t,S)),T())}}}function qt(e,a,r,s={}){Pe("pp-wgk-base",Te);let t=s.accent||Re,n=a.length?a:["Off","On"],o=le(Math.round(r),0,n.length-1),l=le(Math.round(s.defaultIndex??r),0,n.length-1),c=document.createElement("div");c.className="pp-wgk-switch",c.style.setProperty("--wgk-accent",t);let d=lt(e.toUpperCase());d.className="pp-wgk-switch-label";let u=document.createElement("button");u.type="button",u.className="pp-wgk-switch-btn",u.setAttribute("role","switch"),u.setAttribute("aria-label",s.ariaLabel||e);let p=document.createElement("span");p.className="pp-wgk-switch-rail";let g=document.createElement("span");g.className="pp-wgk-switch-knob",p.appendChild(g);let x=document.createElement("span");x.className="pp-wgk-switch-text",u.append(p,x),c.append(d,u);let m=()=>{let i=n.length===2?o===1:o>0;u.setAttribute("aria-checked",String(i)),x.textContent=n[o]||"";let f=n.length===2?n[1-o]:n[(o+1)%n.length];u.title=f?`Switch to ${f}`:e};u.addEventListener("click",()=>{o=n.length===2?1-o:(o+1)%n.length,m(),s.onChange&&s.onChange(o)});let h=(i,f=!1)=>{let y=le(Math.round(i),0,n.length-1);if(y===o){m();return}o=y,m(),f&&s.onChange&&s.onChange(o)};if(s.node&&s.paramId){let i=s.paramId;zt(s.node,{paramId:i,getValue:()=>o,apply:f=>{let y=le(Math.round(f),0,n.length-1);h(y,!0),Bt(s.node,i,y)},defaultValue:l})}return m(),{el:c,getIndex:()=>o,setIndex:h}}function jt(e={}){Pe("pp-wgk-base",Te);let a=Math.max(2,e.segments||16),r=e.orientation||"vertical",s=e.accent||Re,t=e.warn||ka,n=e.hot||xa,o=document.createElement("div");o.className=`pp-wgk-ledmeter pp-wgk-ledmeter--${r}`;let l=document.createElement("div");l.className="pp-wgk-ledmeter-label",l.textContent=e.label||"VU";let c=document.createElement("div");c.className="pp-wgk-ledmeter-track",r==="vertical"?c.style.setProperty("--wgk-led-w",`${e.width||18}px`):c.style.setProperty("--wgk-led-h",`${e.height||14}px`);let d=[];for(let x=0;x<a;x++){let m=document.createElement("span");m.className="pp-wgk-led",m.style.background="rgba(255,255,255,0.12)",c.appendChild(m),d.push(m)}o.append(l,c);let u={level:-1,peak:-1},p=(x,m=0)=>{o.dataset.ppSet=String(Kt());let h=X(Number.isFinite(x)?x:0),i=X(Number.isFinite(m)?m:0);if(Math.abs(h-u.level)<.004&&Math.abs(i-u.peak)<.004)return;u.level=h,u.peak=i;let f=Math.round(h*a),y=i>.01?le(Math.round(i*a)-1,0,a-1):-1;for(let v=0;v<a;v++){let M=d[v],k=(v+.5)/a,_=k>.86?n:k>.66?t:s,T=v<f,A=v===y&&v>=f;T?(M.style.background=_,M.style.boxShadow=`0 0 6px ${_}`,M.style.opacity="1"):A?(M.style.background="#fff5f7",M.style.boxShadow=`0 0 6px ${_}`,M.style.opacity="1"):(M.style.background="rgba(255,255,255,0.12)",M.style.boxShadow="none",M.style.opacity="1")}};p(0,0);let g={el:o,set:p};return Yt.set(o,g),g}var Ne=32,he=64,Ct=new WeakMap;function Kt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Vt(e,a=0,r=1){let s=Number(e);return Number.isFinite(s)?le(s,a,r):a}function It(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(Ne),wave:new Float32Array(he),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Ia(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let s=a.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(r=s)}}catch{}if(!r)try{let s=a&&a.context;if(s&&typeof s.createAnalyser=="function"&&typeof a.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function Fa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,s=null;try{r&&typeof r.getMeterState=="function"&&(s=r.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of o){let d=Number(s[c]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of l){let d=Number(s[c]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=Vt(t),e.meterPeak=Vt(n)}function Ba(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let s=e.lastSample>0?le((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,Ia(e),Fa(e,a);let t=0,n=0,o=0,l=0,c=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,y=0,v=0;for(let k=0;k<f.length;k++){let _=f[k];y+=_*_;let T=_<0?-_:_;T>v&&(v=T)}t=Math.sqrt(y/Math.max(1,f.length)),n=v;let M=Math.max(1,Math.floor(f.length/he));for(let k=0;k<he;k++)r.wave[k]=le(f[Math.min(f.length-1,k*M)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,y=0,v=0;for(let k=0;k<f.length;k++){let _=(f[k]-128)/128;y+=_*_;let T=_<0?-_:_;T>v&&(v=T)}t=Math.sqrt(y/Math.max(1,f.length)),n=v;let M=Math.max(1,Math.floor(f.length/he));for(let k=0;k<he;k++)r.wave[k]=le(((f[Math.min(f.length-1,k*M)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let f=e.freq.length,y=Math.max(2,Math.floor(f*.06)),v=Math.max(y+1,Math.floor(f*.28)),M=Math.max(v+1,Math.floor(f*.82)),k=(_,T)=>{let A=0,G=Math.min(f,T);for(let N=_;N<G;N++)A+=e.freq[N];return G>_?A/(G-_)/255:0};o=k(1,y),l=k(y,v),c=k(v,M);for(let _=0;_<Ne;_++){let T=_/Ne,A=(_+1)/Ne,G=Math.max(1,Math.floor(1+Math.pow(T,1.8)*(f-2))),N=Math.max(G+1,Math.floor(1+Math.pow(A,1.8)*(f-2))),Z=0;for(let S=G;S<Math.min(f,N);S++)Z=Math.max(Z,e.freq[S]);r.spectrum[_]=Math.pow(Z/255,.82)}}}catch{}let u=X(Math.max(t*2.8,e.meterLevel));n=X(Math.max(n*1.35,e.meterPeak,u*.82));let p=u>.014||n>.03;if(!d)for(let f=0;f<Ne;f++){let y=p?n*Math.pow(1-f/Ne,.8)*(.55+.45*Math.sin(a*.004+f*.7)):0;r.spectrum[f]+=(Math.max(0,y)-r.spectrum[f])*.25}let g=le(s*28,.05,.7),x=le(s*6.5,.02,.25);r.level+=(u-r.level)*(u>r.level?g:x),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-s*5.2)),r.bass+=(X(o*1.25)-r.bass)*(o>r.bass?.45:.16),r.mid+=(X(l*1.2)-r.mid)*(l>r.mid?.45:.16),r.high+=(X(c*1.35)-r.high)*(c>r.high?.45:.16),r.active=p,r.time=a/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let h=X(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));r.transient=h,h>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,h*1.15)),e.springVel+=h*6.5),e.kick*=Math.exp(-s*4.8);let i=p?r.level*.55+r.peak*.65:0;return e.springVel+=(i-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=X(Math.max(e.kick,e.spring*.55)),r}function La(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=It(e);return r.triedAnalyser=!0,r}let a=Ct.get(e);return a||(a=It(e),Ct.set(e,a)),a}function ct(e){let a=La(e);return Ba(a,Kt())}var Ue=[],Yt=new WeakMap,Ft=new WeakMap,bt=new WeakMap,je=0,ot=0;function Na(e,a,r,s,t,n){Ue.push({node:e,el:a,stage:r,glowEl:s,arcEl:t,accent:n,deadFrames:0}),za()}function Ra(e){let a=(e||Re).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function ht(e,a){let[r,s,t]=Ra(e);return`rgba(${r},${s},${t},${X(a).toFixed(3)})`}function Ta(e,a){if(!e||Ft.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",r.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(he),new Float32Array(he),new Float32Array(he)],deadFrames:0};a.overlayList.push(n),Ft.set(e,n)}function Wa(e,a,r,s){let t=bt.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},bt.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Ta(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function Da(e,a,r){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let o=t.width,l=t.height;n.clearRect(0,0,o,l);let c=r/1e3,d=a.level,u=a.peak,p=Math.min(1.4,a.spring),g=X(d*.62+p*.48+u*.18),x=Re;e.trails.pop();let m=new Float32Array(he);for(let k=0;k<he;k++){let _=a.wave[k]||0,T=Math.sin(c*2.2+k*.36)*.14+Math.sin(c*3.7+k*.91)*.05;m[k]=_*(.35+u*.9+p*.35)+T*(a.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let h=l*.58,i=l*(.04+Math.min(.14,g*.1+u*.055));for(let k=e.trails.length-1;k>=0;k--){let _=e.trails[k],T=(.1+g*.32)*(1-k*.3);n.beginPath();for(let A=0;A<he;A++){let G=A/(he-1)*o,N=h+_[A]*i;A===0?n.moveTo(G,N):n.lineTo(G,N)}n.strokeStyle=ht(x,T),n.lineWidth=Math.max(.7,(.8+g*1.35)*(1-k*.2)*(o/480)),n.lineJoin="round",n.shadowColor=x,n.shadowBlur=4+u*8+p*5,n.stroke()}let f=Ne,y=Math.max(1,o*.0035),v=Math.max(1.2,(o-y*(f-1))/f-y),M=l*(.06+Math.min(.2,g*.15+p*.06));for(let k=0;k<f;k++){let _=a.spectrum[k]||0;!a.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(c*2.4+k*.55)));let T=Math.pow(X(_),.85)*(.35+g*.75),A=Math.max(1,T*M),G=k*(v+y),N=n.createLinearGradient(0,l,0,l-A);N.addColorStop(0,ht(Re,.08+g*.18)),N.addColorStop(.65,ht(st,.2+g*.3)),N.addColorStop(1,`rgba(74,222,128,${(.16+g*.42).toFixed(3)})`),n.fillStyle=N,n.shadowColor=x,n.shadowBlur=2+u*5,n.fillRect(G,l-A,v,A)}n.restore()}function mt(e){je=0;let a=!1;for(let r=Ue.length-1;r>=0;r--){let s=Ue[r];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&Ue.splice(r,1);continue}s.deadFrames=0,a=!0;let t=s.el.closest(".pp-wgk");t&&Wa(t,s.node,s.accent,e);let n=ct(s.node),o=X(n.level*.52+n.peak*.42+n.kick*.55),l=le(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),s.stage.style.setProperty("--wgk-spring",l.toFixed(3)),s.stage.classList.toggle("is-hot",o>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=le(.28+n.level*.32+l*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${s.accent})`:"")}Ue.forEach(r=>{if(!r.el.isConnected)return;let s=r.el.closest(".pp-wgk");if(!s)return;let t=bt.get(s);if(!t)return;let n=ct(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(a=!0,Da(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let l=Yt.get(o);if(!l)continue;let c=Number(o.dataset.ppSet||"0");e-c>160&&l.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",X(n.level*.5+n.kick*.7).toFixed(3))}}),a?(ot=0,je=requestAnimationFrame(mt)):(ot+=1,ot<40&&(je=requestAnimationFrame(mt)))}function za(){typeof requestAnimationFrame=="function"&&(je||(ot=0,je=requestAnimationFrame(mt)))}var Qt={identifier:"com.riffbox.wam.gritbox-vox",name:"PocketProd gritBox Vox",vendor:"PocketProd.",description:"Underground lo-fi vocal colour: preamp saturation, radio bandpass, crush toggle and slapback delay.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","vocal","lofi","saturation","bitcrush","slapback","radio"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Oa=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=r,n=.095;class o extends s{constructor(c){super(c),this._blocks=0,this._dcX=[0,0],this._dcY=[0,0],this._ic1=[0,0],this._ic2=[0,0],this._holdCount=[0,0],this._holdValue=[0,0],this._delay=[null,null],this._delayLen=0,this._writeIdx=0,this._fbLp=[0,0],this._level=0,this._clip=0}_generateWamParameterInfo(){return{drive:new t("drive",{type:"float",label:"Drive",defaultValue:.45,minValue:0,maxValue:1,units:""}),tone:new t("tone",{type:"float",label:"Tone / Bandpass",defaultValue:1200,minValue:200,maxValue:5e3,exponent:.5,units:"Hz"}),crunch:new t("crunch",{type:"float",label:"Crunch",defaultValue:.35,minValue:0,maxValue:1,units:""}),crush:new t("crush",{type:"boolean",label:"Crush Toggle",defaultValue:0,minValue:0,maxValue:1,discreteStep:1}),slapback:new t("slapback",{type:"float",label:"Slapback",defaultValue:.25,minValue:0,maxValue:1,units:""}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:1,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize(),this._blocks=0,this._dcX=[0,0],this._dcY=[0,0],this._ic1=[0,0],this._ic2=[0,0],this._holdCount=[0,0],this._holdValue=[0,0],this._delayLen=Math.ceil(a.sampleRate*(n+.03)),this._delay=[new Float32Array(this._delayLen),new Float32Array(this._delayLen)],this._writeIdx=0,this._fbLp=[0,0],this._level=0,this._clip=0}_process(c,d,u,p){let g=u[0],x=p[0];if(!x||x.length===0)return;let m=a.sampleRate,h=this._parameterInterpolators,i=oe=>h[oe].values[c],f=Math.max(0,Math.min(1,i("drive"))),y=Math.max(200,Math.min(5e3,i("tone"))),v=Math.max(0,Math.min(1,i("crunch"))),M=i("crush")>=.5,k=Math.max(0,Math.min(1,i("slapback"))),_=Math.max(0,Math.min(1,i("mix"))),T=!!(g&&g.length>0),A=Math.min(2,x.length),G=1+f*18,N=1/(1+f*4.2),Z=.06+f*.14+v*.05,S=Math.tanh(Z),z=v*.45,K=1-z,ye=Math.exp(-2*Math.PI*22/m),we=1/(1.15+f*1.1+v*2.2),De=Math.min(m*.42,Math.max(60,y)),_e=Math.tan(Math.PI*De/m),re=1/(1+_e*(_e+we)),b=_e*re,Ae=_e*b,P=we,E=Math.max(2,Math.round(16-v*11)),V=2/Math.pow(2,E),O=1/V,H=Math.max(1,Math.round(1+v*24)),Y=this._delayLen,Ce=Math.min(Y-2,Math.max(1,Math.round(m*n))),ze=.2,Ke=1-Math.exp(-2*Math.PI*2800/m),Oe=k*.55,w=this._delay[0],I=this._delay[1],W=this._dcX[0],F=this._dcY[0],L=this._dcX[1],B=this._dcY[1],Q=this._ic1[0],$=this._ic2[0],ne=this._ic1[1],be=this._ic2[1],de=this._holdCount[0],ee=this._holdCount[1],q=this._holdValue[0],j=this._holdValue[1],pe=this._fbLp[0],C=this._fbLp[1],R=this._writeIdx,te=0,ce=0;for(let oe=c;oe<d;oe++){let me=T?g[0][oe]:0,Le=T&&g.length>1?g[1][oe]:me,Ge=me,Ee=Le,ue=Ge*G+Z,Me=Ee*G+Z,Ve=Math.max(Math.abs(ue),Math.abs(Me));Ve>1&&(te+=Math.min(1,Ve-1));let ke,Ie;if(v>1e-4){let ta=Math.tanh(ue)-S,aa=Math.tanh(Me)-S,ra=Math.max(-1,Math.min(1,ue*1.6-.08)),na=Math.max(-1,Math.min(1,Me*1.6-.08));ke=ta*K+ra*z,Ie=aa*K+na*z}else ke=Math.tanh(ue)-S,Ie=Math.tanh(Me)-S;ke*=N,Ie*=N;let He=ke-W+ye*F;W=ke,F=He;let Ye=Ie-L+ye*B;L=Ie,B=Ye;let D=He-$,U=re*Q+b*D,J=$+b*Q+Ae*D;Q=2*U-Q,$=2*J-$;let ge=U*P;D=Ye-be,U=re*ne+b*D,J=be+b*ne+Ae*D,ne=2*U-ne,be=2*J-be;let Fe=U*P,ve=ge,fe=Fe;M&&(de<=0&&(q=Math.round(ge*O)*V,de=H),de--,ee<=0&&(j=Math.round(Fe*O)*V,ee=H),ee--,ve=q,fe=j);let ae=R-Ce;ae<0&&(ae+=Y);let Qe=w[ae],Je=I[ae],Xe=Qe*.88+Je*.12,xt=Je*.88+Qe*.12;pe+=Ke*(Xe-pe),C+=Ke*(xt-C),Number.isFinite(ve)||(ve=0),Number.isFinite(fe)||(fe=0),Number.isFinite(pe)||(pe=0),Number.isFinite(C)||(C=0),w[R]=ve+Math.max(-2,Math.min(2,pe))*ze,I[R]=fe+Math.max(-2,Math.min(2,C))*ze,R++,R>=Y&&(R=0);let Jt=ve+Xe*Oe,Xt=fe+xt*Oe,Zt=Math.tanh(Jt*1.15)/1.15,ea=Math.tanh(Xt*1.15)/1.15,Ze=me*(1-_)+Zt*_,et=Le*(1-_)+ea*_;Number.isFinite(Ze)||(Ze=0),Number.isFinite(et)||(et=0);let kt=Math.max(Math.abs(Ze),Math.abs(et));kt>ce&&(ce=kt),A>0&&(x[0][oe]=Ze),A>1&&(x[1][oe]=et)}this._dcX[0]=W,this._dcY[0]=F,this._dcX[1]=L,this._dcY[1]=B,this._ic1[0]=Q,this._ic2[0]=$,this._ic1[1]=ne,this._ic2[1]=be,this._holdCount[0]=de,this._holdCount[1]=ee,this._holdValue[0]=q,this._holdValue[1]=j,this._fbLp[0]=pe,this._fbLp[1]=C,this._writeIdx=R;let xe=Math.max(1,d-c),se=Math.min(1,ce),ie=Math.min(1,te/xe);if(this._level+=(se>this._level?.4:.08)*(se-this._level),this._clip+=(ie>this._clip?.35:.06)*(ie-this._clip),this._blocks++,this._blocks>=6){this._blocks=0;try{this.port.postMessage({__ppMeter:{level:this._level,clipped:Math.max(this._clip,M?.25:0)}})}catch{}}}}if(!r.PocketProdGritboxVoxProcessor){r.PocketProdGritboxVoxProcessor=o;try{a.registerProcessor(e,o)}catch(l){console.warn(l)}}return o},dt=class extends Et{static async addModules(a,r){await super.addModules(a,r),await Se(a.audioWorklet,Oa,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={level:0,clipped:0},this.port.addEventListener("message",r=>{let s=r.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},wt=class extends vt{constructor(a,r){super(a,r),Object.assign(this._descriptor,Qt)}async createAudioNode(){await dt.addModules(this.audioContext,this.moduleId);let a=new dt(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},s={};try{let[w,I]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=w||{},s=I||{}}catch(w){console.warn("gritBox Vox GUI could not read parameters",w)}let t=new Map;for(let w of Object.values(r)){if(!w||typeof w!="object")continue;let I=typeof w.id=="string"&&w.id?w.id:"";I&&t.set(I,{...w,id:I})}let n=w=>{let I=s[w]?.value;return Number.isFinite(I)?I:t.get(w)?.defaultValue??0},o=(w,I)=>{t.get(w)&&Promise.resolve(a.setParameterValues({[w]:{id:w,value:I,normalized:!1}})).catch(()=>{})},l=w=>Math.max(0,Math.min(1,Number.isFinite(w)?w:0)),c="#fb923c",d=Ot({title:"gritBox Vox",subtitle:"VOCAL COLOUR UNIT",tagline:"Underground vocal colour with preamp grit, radio bandpass, crush and slapback.",accent:c,variant:"console",screws:!0,presetId:Qt.identifier,presets:[{name:"Telephone Radio Vox",values:{drive:.6,tone:1400,crunch:.55,crush:1,slapback:.12,mix:1}},{name:"Distorted Rage Ad-Lib",values:{drive:.95,tone:800,crunch:.9,crush:1,slapback:.3,mix:1}},{name:"Natural Emo Rap",values:{drive:.22,tone:2600,crunch:.18,crush:0,slapback:.1,mix:.8}},{name:"Clean Pop Polish",values:{drive:.15,tone:3200,crunch:.1,crush:0,slapback:.06,mix:.75}},{name:"Lo-Fi Emo Rap",values:{drive:.5,tone:1100,crunch:.45,crush:1,slapback:.45,mix:.95}},{name:"Cassette Demo Vox",values:{drive:.38,tone:1800,crunch:.32,crush:0,slapback:.22,mix:.9}},{name:"808 Speaker Grime",values:{drive:.72,tone:650,crunch:.72,crush:1,slapback:.28,mix:1}},{name:"Broken Radio",values:{drive:.55,tone:450,crunch:.6,crush:1,slapback:.1,mix:1}}]}),u=d.root,p=d.body;u.classList.add("pp-gbv"),u.style.background="radial-gradient(120% 90% at 18% 0%, rgba(251,146,60,0.22), transparent 56%), radial-gradient(90% 75% at 88% 0%, rgba(234,88,12,0.13), transparent 58%), linear-gradient(160deg, #2a1b12 0%, #130d09 52%, #1d120b 100%)",u.style.borderColor="rgba(251,146,60,0.3)",u.style.setProperty("--wgk-ink","#fff5ea"),u.style.setProperty("--wgk-ink-soft","#c4a78f"),u.style.setProperty("--wgk-line","rgba(251,146,60,0.22)"),u.style.setProperty("--wgk-inset","rgba(9,6,4,0.46)"),u.style.setProperty("--wgk-value-bg","rgba(10,6,3,0.84)"),Pe("pp-gbv-style",`.pp-gbv::before{display:none !important;}
.pp-gbv .pp-wgk-tagline{color:#d2b39a;}
.pp-gbv-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.34);background:#0e0906;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-gbv-mascot{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.36);background:#110a06;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-gbv-chain{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0;padding:5px 6px;border-radius:9px;border:1px solid rgba(251,146,60,0.2);background:rgba(0,0,0,0.3);}
.pp-gbv-pill{flex:1 1 auto;text-align:center;padding:5px 4px;border-radius:6px;border:1px solid rgba(255,255,255,0.07);background:rgba(255,255,255,0.025);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7.5px;font-weight:700;letter-spacing:0.06em;color:#8b7361;white-space:nowrap;transition:all 120ms linear;}
.pp-gbv-pill[data-on="true"]{border-color:rgba(251,146,60,0.42);background:rgba(251,146,60,0.1);color:#fdba74;}
.pp-gbv-pill[data-hot="true"]{border-color:#fb923c;background:rgba(251,146,60,0.28);color:#fff7ed;box-shadow:0 0 10px rgba(251,146,60,0.35);}
.pp-gbv-arrow{flex:none;font-size:9px;font-weight:700;color:#6f5745;}
.pp-gbv-meterrow{display:flex;align-items:stretch;gap:7px;min-width:0;}
.pp-gbv-meterpanel{display:flex;flex:1 1 auto;align-items:center;min-width:0;padding:7px 8px !important;border-radius:10px !important;background:linear-gradient(180deg, rgba(9,6,4,0.92), rgba(20,13,9,0.96)) !important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.05) !important;}
.pp-gbv-meterpanel .pp-wgk-ledmeter{width:100%;align-items:stretch;gap:3px;}
.pp-gbv-meterpanel .pp-wgk-ledmeter-track{width:100%;}
.pp-gbv-meterpanel .pp-wgk-ledmeter-label{text-align:left;color:#b89a83;}
.pp-gbv-led{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:62px;min-height:44px;padding:4px 3px;border-radius:10px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.03);color:#a58b75;font-family:inherit;font-size:7px;font-weight:700;letter-spacing:0.08em;cursor:pointer;touch-action:manipulation;}
.pp-gbv-led-dot{width:9px;height:9px;border-radius:50%;background:#4a3a2e;transition:all 120ms linear;}
.pp-gbv-crushrow{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;}
.pp-gbv-crushrow .pp-wgk-switch{flex:none;}
.pp-gbv-hint{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px;text-align:right;}
.pp-gbv-hint b{font-size:8px;font-weight:700;letter-spacing:0.14em;color:#fdba74;}
.pp-gbv-hint span{font-size:8px;line-height:1.3;color:#9e8370;}
@media (max-width:350px){.pp-gbv .pp-wgk-title-wrap{flex-basis:100%;}.pp-gbv .pp-wgk-subtitle{text-align:left;}.pp-gbv-pill{font-size:7px;letter-spacing:0.03em;padding:5px 2px;}}`);let g=document.createElement("div");g.className="pp-gbv-chain";let x={};[["preamp","PREAMP"],["radio","RADIO BP"],["crushStage","CRUSH"],["slap","SLAPBACK"]].forEach(([w,I],W)=>{if(W>0){let L=document.createElement("span");L.className="pp-gbv-arrow",L.textContent="\u203A",g.appendChild(L)}let F=document.createElement("span");F.className="pp-gbv-pill",F.textContent=I,g.appendChild(F),x[w]=F}),p.appendChild(g);let h=document.createElement("canvas");h.width=540,h.height=240,h.className="pp-gbv-mascot",h.setAttribute("aria-label","gritBox Vox robot amp-head with animated VU meter eyes and vibrating speaker mouth"),p.appendChild(h);let i=h.getContext("2d"),f=document.createElement("canvas");f.width=540,f.height=206,f.className="pp-gbv-canvas",f.setAttribute("aria-label","gritBox Vox live preamp waveform, bandpass response and crush visualizer"),p.appendChild(f);let y=document.createElement("div");y.className="pp-gbv-meterrow";let v=Ht("pp-gbv-meterpanel"),M=jt({segments:26,orientation:"horizontal",height:12,accent:"#4ade80",warn:"#fbbf24",hot:"#fb7185",label:"Output Level"});v.appendChild(M.el);let k=document.createElement("button");k.type="button",k.className="pp-gbv-led",k.setAttribute("aria-label","Toggle crush");let _=document.createElement("span");_.className="pp-gbv-led-dot";let T=document.createElement("span");T.textContent="CRUSH OFF",k.append(_,T),y.append(v,k),p.appendChild(y);let A=n("crush")>=.5,G=qt("Crush",["Off","On"],A?1:0,{accent:c,ariaLabel:"Crush toggle",node:a,paramId:"crush",defaultIndex:0,onChange:w=>{A=w===1,N(),o("crush",w)}}),N=()=>{G.setIndex(A?1:0,!1),k.setAttribute("aria-pressed",String(A)),k.style.borderColor=A?"rgba(251,146,60,0.7)":"rgba(255,255,255,0.1)",k.style.background=A?"rgba(251,146,60,0.16)":"rgba(255,255,255,0.03)",k.style.color=A?"#fff7ed":"#a58b75",_.style.background=A?c:"#4a3a2e",_.style.boxShadow=A?"0 0 9px #fb923c":"none",T.textContent=A?"CRUSH ON":"CRUSH OFF"};k.addEventListener("click",()=>{A=!A,N(),o("crush",A?1:0)}),p.appendChild(Gt("Vocal Colour"));let Z=$t(3,{narrowCols:2,gap:"8px 6px"}),S=new Map,z=[],K=(w,I)=>{let W=t.get(w);if(!W)return null;let F=Ut(a,W,n(w),I);return S.set(w,F),z.push(F),Z.appendChild(F.el),F};K("drive",{accent:"#fb923c",size:64,cap:"obsidian",label:"Drive",format:w=>`${Math.round(w*100)}%`}),K("tone",{accent:"#fbbf24",size:64,cap:"obsidian",label:"Tone",format:w=>w>=1e3?`${(w/1e3).toFixed(2)} kHz`:`${Math.round(w)} Hz`}),K("crunch",{accent:"#f97316",size:64,cap:"obsidian",label:"Crunch",format:w=>`${Math.round(w*100)}%`}),K("slapback",{accent:"#fdba74",size:64,cap:"obsidian",label:"Slapback",format:w=>`${Math.round(w*100)}%`}),K("mix",{accent:"#f2ede2",size:64,cap:"cream",label:"Mix",format:w=>`${Math.round(w*100)}%`}),p.appendChild(Z);let ye=document.createElement("div");ye.className="pp-gbv-crushrow";let We=document.createElement("div");We.className="pp-gbv-hint";let we=document.createElement("b");we.textContent="PREAMP GRIT \xB7 CRUSH";let De=document.createElement("span");De.textContent="Bit-depth stair-step and sample hold",We.append(we,De),ye.append(G.el,We),p.appendChild(ye);let _e=w=>{let I=w&&w.detail&&w.detail.data;if(!I||!I.id)return;let W=t.get(I.id);if(!W)return;let F=Number(I.value);if(!Number.isFinite(F))return;if(I.normalized&&(F=W.minValue+F*(W.maxValue-W.minValue)),I.id==="crush"){let B=F>=.5;B!==A&&(A=B,N());return}let L=S.get(I.id);L&&L.setFromCode(F)};a.addEventListener("wam-automation",_e);let re=(w,I=0)=>{let W=S.get(w),F=W?W.getValue():n(w);return Number.isFinite(F)?F:I},b=f.getContext("2d"),Ae=0,P=!0,E=0,V=0,O=0,H="",Y=A,Ce=w=>{let I=w>.22,W=`${A?1:0}|${I?1:0}`;if(W===H)return;H=W;let F=(L,B,Q)=>{let $=x[L];$&&($.dataset.on=B?"true":"false",$.dataset.hot=Q?"true":"false")};F("preamp",!0,I),F("radio",!0,!1),F("crushStage",A,A&&I),F("slap",!0,!1)},ze=(w,I,W,F,L)=>{if(i.beginPath(),i.roundRect){i.roundRect(w,I,W,F,L);return}i.moveTo(w+L,I),i.arcTo(w+W,I,w+W,I+F,L),i.arcTo(w+W,I+F,w,I+F,L),i.arcTo(w,I+F,w,I,L),i.arcTo(w,I,w+W,I,L),i.closePath()},Ke=(w,I,W)=>{if(!i)return;let F=h.width,L=h.height,B=F*.5;i.clearRect(0,0,F,L);let Q=i.createRadialGradient(B,L*.46,12,B,L*.46,F*.6);Q.addColorStop(0,`rgba(150,72,18,${.4+I*.25+w.level*.1})`),Q.addColorStop(.52,"#110a06"),Q.addColorStop(1,"#070403"),i.fillStyle=Q,i.fillRect(0,0,F,L),i.strokeStyle="rgba(251,146,60,0.07)",i.lineWidth=1;for(let C=54;C<F;C+=72)i.beginPath(),i.moveTo(C,22),i.lineTo(C,L-20),i.stroke();let $=l(I*.65+W*.35+(A?.3:0)+w.level*.35+w.spring*.3),ne=l(I*.5+W*.45+(A?.32:0)+O*.5+w.transient*.7+w.spring*.4),be=w.kick>.1?Math.sin(E*74)*w.kick*2.4:0;i.save(),i.translate(be,0);for(let C of[-1,1]){let R=B+C*142,te=126;i.fillStyle="#1a120c",i.beginPath(),i.arc(R,te,20,0,Math.PI*2),i.fill(),i.strokeStyle=`rgba(251,146,60,${.45+$*.35})`,i.lineWidth=2,i.stroke();let ce=-Math.PI*.75+l(I*.7+W*.3+w.level*.2)*Math.PI*1.5;i.strokeStyle="#fdba74",i.lineWidth=3,i.lineCap="round",i.beginPath(),i.moveTo(R,te),i.lineTo(R+Math.cos(ce)*13,te+Math.sin(ce)*13),i.stroke(),i.fillStyle="#f97316",i.beginPath(),i.arc(R,te,4,0,Math.PI*2),i.fill()}for(let[C,R]of[[B-46,-1],[B+46,1]])i.strokeStyle="#7c4a24",i.lineWidth=4,i.lineCap="round",i.beginPath(),i.moveTo(C,64),i.lineTo(C+R*10,32),i.stroke(),i.fillStyle=`rgba(255,170,80,${.5+w.peak*.4+$*.2})`,i.shadowColor="#fb923c",i.shadowBlur=7+w.spring*13,i.beginPath(),i.arc(C+R*10,30,4.6+w.spring*2,0,Math.PI*2),i.fill(),i.shadowBlur=0;let de=i.createLinearGradient(0,60,0,200);de.addColorStop(0,"#6d4526"),de.addColorStop(.42,"#3b2414"),de.addColorStop(1,"#1c1008"),i.fillStyle=de,ze(B-118,60,236,142,24),i.fill(),i.strokeStyle=`rgba(251,146,60,${.5+$*.35})`,i.lineWidth=2.6,i.shadowColor="#fb923c",i.shadowBlur=4+$*11,i.stroke(),i.shadowBlur=0,i.strokeStyle="rgba(255,210,170,0.22)",i.lineWidth=2;for(let C=0;C<5;C++)i.beginPath(),i.moveTo(B-34+C*17,68),i.lineTo(B-34+C*17,78),i.stroke();for(let[C,R]of[[B-100,78],[B+100,78],[B-100,184],[B+100,184]])i.fillStyle="#f0c08c",i.beginPath(),i.arc(C,R,3.2,0,Math.PI*2),i.fill();for(let[C,R,te]of[[B-50,V,"L"],[B+50,V,"R"]]){i.fillStyle="#0d0805",i.beginPath(),i.arc(C,112,25+5.5,0,Math.PI*2),i.fill(),i.strokeStyle="rgba(251,146,60,0.55)",i.lineWidth=2,i.stroke();let se=i.createRadialGradient(C,107,2,C,112,25);se.addColorStop(0,"#fff7e0"),se.addColorStop(1,"#e2bd90"),i.fillStyle=se,i.beginPath(),i.arc(C,112,25,0,Math.PI*2),i.fill(),i.strokeStyle="rgba(70,42,20,0.75)",i.lineWidth=1.3,i.beginPath(),i.arc(C,116,18,Math.PI*1.16,Math.PI*1.84),i.stroke(),i.strokeStyle="#c2410c",i.lineWidth=2.2,i.beginPath(),i.arc(C,116,18,Math.PI*1.68,Math.PI*1.84),i.stroke();let ie=Math.PI*1.78-l(R*1.15+O*.15)*Math.PI*.62;i.strokeStyle="#1f1208",i.lineWidth=2.2,i.lineCap="round",i.beginPath(),i.moveTo(C,116),i.lineTo(C+Math.cos(ie)*21,116+Math.sin(ie)*21),i.stroke(),i.fillStyle="#211209",i.beginPath(),i.arc(C,116,3.2,0,Math.PI*2),i.fill(),i.font='700 7px "JetBrains Mono", ui-monospace, monospace',i.fillStyle="#4a2a14",i.textAlign="center",i.textBaseline="middle",i.fillText(te,C,126),i.strokeStyle="#fdba74",i.lineWidth=3,i.beginPath(),i.moveTo(C-21,91+$*2),i.lineTo(C+21,88),i.stroke()}let ee=170,q=142+w.level*8,j=40+w.level*8+w.kick*5;i.fillStyle="#0a0604",ze(B-q/2-5,ee-j/2-4,q+10,j+8,12),i.fill(),i.strokeStyle=`rgba(251,146,60,${.5+$*.4})`,i.lineWidth=2,i.stroke();let pe=i.createRadialGradient(B-8,ee-6,2,B,ee,q*.42);pe.addColorStop(0,$>.65?"#9a3412":"#33200f"),pe.addColorStop(.6,"#150c06"),pe.addColorStop(1,"#070403"),i.fillStyle=pe,ze(B-q/2,ee-j/2,q,j,9),i.fill();for(let C=1;C<=3;C++){let R=Math.sin(E*(22+C*5))*(.6+w.level*2.2+w.kick*2.4);i.strokeStyle=`rgba(253,186,116,${.32-C*.06})`,i.lineWidth=1.3,i.beginPath(),i.ellipse(B,ee,q*(.12+C*.13)+R,j*(.25+C*.12)+R*.6,0,0,Math.PI*2),i.stroke()}for(let C=-4;C<=4;C++){let R=Math.sin(E*32+C*1.3)*(w.level*2+w.kick*2.6);i.strokeStyle="rgba(8,5,3,0.72)",i.lineWidth=1.8,i.beginPath(),i.moveTo(B+C*15,ee-j/2+3+R),i.lineTo(B+C*15,ee+j/2-3+R),i.stroke()}if(i.fillStyle=$>.65?"#fde68a":"#fb923c",i.shadowColor="#fb923c",i.shadowBlur=5+w.kick*12,i.beginPath(),i.arc(B,ee,7+w.kick*3,0,Math.PI*2),i.fill(),i.shadowBlur=0,ne>.14){i.save(),i.globalCompositeOperation="lighter";let C=2+Math.round(ne*4);for(let R=0;R<C;R++){let te=Math.sin(R*17.3+Math.floor(E*19)*3.7)*43758.5,ce=R%2===0?-1:1,xe=B+ce*(126+Math.abs(te)%1*10),se=78+Math.abs(Math.sin(te*1.9))%1*104;i.strokeStyle=R%2===0?"#fde68a":"#fdba74",i.lineWidth=1.4+ne*1.4,i.shadowColor="#fb923c",i.shadowBlur=9,i.beginPath(),i.moveTo(xe,se);let ie=xe,oe=se;for(let me=0;me<3;me++)ie+=ce*(10+Math.abs(Math.sin(te*(me+2.1)))%1*13),oe+=(Math.abs(Math.sin(te*(me+4.7)+E*10))%1-.5)*22,i.lineTo(ie,oe);i.stroke(),i.fillStyle="#fff7ed",i.beginPath(),i.arc(xe,se,2+ne*2,0,Math.PI*2),i.fill()}i.restore()}i.restore(),i.font='700 9px "JetBrains Mono", ui-monospace, monospace',i.textBaseline="top",i.textAlign="left",i.fillStyle="#fdba74",i.fillText("GRITBOX VOX \xB7 VOCAL-BOT",12,9),i.textAlign="right",i.fillStyle=ne>.45?"#fde68a":"rgba(253,186,116,0.8)",i.fillText(`${A?"CRUSH ON":"PREAMP"} \xB7 SPARK ${Math.round(ne*100)}%`,F-12,9)},Oe=()=>{if(!P)return;E+=.016;let w=typeof a.getMeterState=="function"?a.getMeterState():{level:0,clipped:0},I=ct(a),W=l(w.level),F=l(w.clipped);if(V+=(W-V)*(W>V?.4:.1),O+=(F-O)*.28,Y!==A&&(Y=A,N()),M.set(l(V),l(Math.max(V,O))),Ce(O),Ke(I,l(re("drive",.45)),l(re("crunch",.35))),!b){Ae=requestAnimationFrame(Oe);return}let L=f.width,B=f.height,Q=l(re("drive",.45)),$=Math.max(200,Math.min(5e3,re("tone",1200))),ne=l(re("crunch",.35)),be=l(re("slapback",.25)),de=l(re("mix",1));b.clearRect(0,0,L,B);let ee=b.createLinearGradient(0,0,L,B);ee.addColorStop(0,"#1a100a"),ee.addColorStop(.52,"#0e0805"),ee.addColorStop(1,"#1b1009"),b.fillStyle=ee,b.fillRect(0,0,L,B),b.strokeStyle="rgba(251,146,60,0.08)",b.lineWidth=1;for(let D=1;D<6;D++){let U=20+(B-54)/6*D;b.beginPath(),b.moveTo(14,U),b.lineTo(L-14,U),b.stroke()}for(let D=60;D<L-20;D+=60)b.beginPath(),b.moveTo(D,20),b.lineTo(D,B-34),b.stroke();let q=92,j=74,pe=.55+be*1.35,C=.05+.9*Math.pow(l(($-200)/4800),.7),R=(.58+.42*Math.min(1,V*1.5))*de,te=[],ce=[],xe=0,se=0;for(let D=0;D<=L;D+=2){let J=D/L*Math.PI*2*3+E*1.7,ge=(Math.sin(J)*.62+Math.sin(J*2+.5)*.24+Math.sin(J*3.02+1.3)*.12)*R,Fe=J-pe,ve=(Math.sin(Fe)*.62+Math.sin(Fe*2+.5)*.24+Math.sin(Fe*3.02+1.3)*.12)*R,fe=.1+Q*.24,ae=ge*(1+Q*2.2)+Math.sin(J*2.01+.8)*ne*.18;ae=ae>=0?Math.tanh(ae*(1+Q*2.4)+fe)-Math.tanh(fe):Math.tanh(ae*(1+Q*1.2)-fe)+Math.tanh(fe)*.72;let Qe=Math.tanh(ve*(1+Q*2.2)+fe)*(.34*be);ae=ae*.84+Qe,xe+=(ae-xe)*C,ae=xe,A&&(ae=Math.round(ae*7)/7);let Je=q-ae*j,Xe=q-ge*j*.72;te.push([D,Xe]),ce.push([D,Je]),se=Math.max(se,Math.abs(ae))}let ie=O>.18||se>.95,oe=q-j*.78,me=q+j*.78;b.save(),b.setLineDash([6,4]),b.lineWidth=ie?1.8:1.1,b.strokeStyle=ie?"rgba(255,106,72,0.95)":"rgba(251,146,60,0.44)",b.shadowColor="#ef4444",b.shadowBlur=ie?12:4,b.beginPath(),b.moveTo(14,oe),b.lineTo(L-14,oe),b.moveTo(14,me),b.lineTo(L-14,me),b.stroke(),b.restore(),b.beginPath(),te.forEach(([D,U],J)=>J===0?b.moveTo(D,U):b.lineTo(D,U)),b.strokeStyle="rgba(255,255,255,0.2)",b.lineWidth=1.1,b.stroke();let Le=b.createLinearGradient(0,q-j,0,q+j);Le.addColorStop(0,"#fde68a"),Le.addColorStop(.45,"#fb923c"),Le.addColorStop(1,"#ea580c"),b.save(),b.shadowColor=A?"rgba(253,186,116,0.95)":"rgba(251,146,60,0.7)",b.shadowBlur=A?12:7,b.beginPath(),ce.forEach(([D,U],J)=>J===0?b.moveTo(D,U):b.lineTo(D,U)),b.strokeStyle=Le,b.lineWidth=A?2.6:2.2,b.lineJoin="round",b.stroke(),b.restore(),b.lineTo(L,q),b.lineTo(0,q),b.closePath();let Ge=b.createLinearGradient(0,q-j,0,q+j);Ge.addColorStop(0,"rgba(251,146,60,0.22)"),Ge.addColorStop(1,"rgba(251,146,60,0.02)"),b.fillStyle=Ge,b.fill();let Ee=16,ue=L-32,Me=160,Ve=B-12,ke=Ve-Me;b.fillStyle="rgba(255,255,255,0.03)",b.fillRect(Ee,Me,ue,ke),b.strokeStyle="rgba(251,146,60,0.16)",b.strokeRect(Ee+.5,Me+.5,ue-1,ke-1);let Ie=Math.log($/200)/Math.log(5e3/200),He=Ee+10+Ie*(ue-20),Ye=ue*(.07+.11*(1-Math.abs(Ie-.5)*.4));b.beginPath();for(let D=0;D<=120;D++){let U=D/120,J=Ee+6+U*(ue-12),ge=(J-He)/Ye,Fe=.12+.82*Math.exp(-ge*ge*2.4)*(.72+.28*Math.exp(-Math.max(0,ge)*1.4)),ve=Ve-4-Fe*(ke-8);D===0?b.moveTo(J,ve):b.lineTo(J,ve)}if(b.strokeStyle="#fbbf24",b.lineWidth=1.8,b.stroke(),b.lineTo(Ee+ue-6,Ve-2),b.lineTo(Ee+6,Ve-2),b.closePath(),b.fillStyle="rgba(251,191,36,0.12)",b.fill(),A)for(let U=0;U<14;U++){let J=Ee+10+U/13*(ue-20),ge=3+(U*5+Math.floor(E*5))%7*2;b.fillStyle=U%2===0?"rgba(253,186,116,0.75)":"rgba(251,146,60,0.55)",b.fillRect(J-1,Me+ke*.5-ge*.5,2.2,ge)}b.fillStyle="#fbbf24",b.beginPath(),b.arc(He,Ve-6,2.6,0,Math.PI*2),b.fill(),b.font='700 10px "JetBrains Mono", ui-monospace, monospace',b.textBaseline="top",b.textAlign="left",b.fillStyle="#fdba74",b.fillText(`PREAMP \xB7 CRUSH ${A?"ON":"OFF"} \xB7 SLAP ${Math.round(be*100)}%`,16,7),b.textAlign="right",b.fillStyle=ie?"#fca5a5":"rgba(253,186,116,0.8)",b.fillText(ie?"\u25CF CLIP":`MIX ${Math.round(de*100)}%`,L-16,7),b.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',b.textBaseline="bottom",b.textAlign="left",b.fillStyle="rgba(253,186,116,0.8)",b.fillText(`DRIVE ${Math.round(Q*100)}% \xB7 TONE ${$>=1e3?($/1e3).toFixed(1)+" kHz":Math.round($)+" Hz"} \xB7 CRUNCH ${Math.round(ne*100)}%`,16,B-3),b.textAlign="right",b.fillStyle="rgba(255,245,234,0.55)",b.fillText(ie?"HARD CEILING":"RADIO BANDPASS",L-16,B-3),Ae=requestAnimationFrame(Oe)};return N(),Ce(0),Ae=requestAnimationFrame(Oe),u.disconnectGui=()=>{P=!1,cancelAnimationFrame(Ae),a.removeEventListener("wam-automation",_e)},u}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{wt as default};
