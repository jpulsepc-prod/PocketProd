var dn=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,n,a){return new this(e,n).initialize(a)}constructor(e,n){this._groupId=e,this._audioContext=n,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Nt=dn,un=e=>{let n=globalThis;class a{static getStorageForCapacity(t,r){if(!r.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*r.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,r){if(!r.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=r,this._capacity=(t.byteLength-8)/r.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new r(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let r=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===r)return 0;let o=Math.min(this._availableWrite(r,s),t.length),u=Math.min(this._storageCapacity()-s,o),d=o-u;return this._copy(t,0,this.storage,s,u),this._copy(t,u,this.storage,0,d),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let r=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===r)return 0;let o=!Number.isInteger(t),u=Math.min(this._availableRead(r,s),o?t.length:t);if(o){let d=Math.min(this._storageCapacity()-r,u),g=u-d;this._copy(this.storage,r,t,0,d),this._copy(this.storage,0,t,d,g)}return Atomics.store(this.read_ptr,0,(r+u)%this._storageCapacity()),u}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),r=Atomics.load(this.write_ptr,0);return this._availableRead(t,r)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),r=Atomics.load(this.write_ptr,0);return this._availableWrite(t,r)}_availableRead(t,r){return r>t?r-t:r+this._storageCapacity()-t}_availableWrite(t,r){let s=t-r-1;return r>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,r,s,o,u){for(let d=0;d<u;d++)s[o+d]=t[r+d]}}if(n.AudioWorkletProcessor){let i=n.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=a)}return a},It=un,gn=e=>{let n=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,r,s,o=void 0){if(o===void 0?o=a.DefaultArrayCapacity:o=Math.max(o,a.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let u=r*o;return t.getStorageForCapacity(u,s)}constructor(t,r,s,o,u=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=r,u===void 0?u=a.DefaultArrayCapacity:u=Math.max(u,a.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,r){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;r&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(n.AudioWorkletProcessor){let i=n.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=a)}return a},bn=gn;var hn=e=>{let n=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,r,s=void 0){s===void 0?s=a.DefaultExtraBytesPerEvent:s=Math.max(s,a.DefaultExtraBytesPerEvent);let o=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+s)*r;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,r,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,g)=>{let p=0;switch(d){case"wam-automation":p=a.WamAutomationEventBytes;break;case"wam-transport":p=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":p=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":p=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=p,this._encodeEventType[d]=g,this._decodeEventType[g]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=r,o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,r,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[r]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let r=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let u=this._eventSizeBytes[s];r=this._writeHeader(u,s,o);let{data:d}=t,g=this._encodeParameterId[d.id],{value:p,normalized:h}=d;this._eventBytesView.setUint16(r,g),r+=2,this._eventBytesView.setFloat64(r,p),r+=8,this._eventBytesView.setUint8(r,h?1:0),r+=1}break;case"wam-transport":{let u=this._eventSizeBytes[s];r=this._writeHeader(u,s,o);let{data:d}=t,{currentBar:g,currentBarStarted:p,tempo:h,timeSigNumerator:m,timeSigDenominator:f,playing:w}=d;this._eventBytesView.setUint32(r,g),r+=4,this._eventBytesView.setFloat64(r,p),r+=8,this._eventBytesView.setFloat64(r,h),r+=8,this._eventBytesView.setUint8(r,m),r+=1,this._eventBytesView.setUint8(r,f),r+=1,this._eventBytesView.setUint8(r,w?1:0),r+=1}break;case"wam-mpe":case"wam-midi":{let u=this._eventSizeBytes[s];r=this._writeHeader(u,s,o);let{data:d}=t,{bytes:g}=d,p=0;for(;p<3;)this._eventBytesView.setUint8(r,g[p]),r+=1,p++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let u=null;if(t.type==="wam-info"){let{data:m}=t;u=new TextEncoder().encode(m.instanceId)}else{let{data:m}=t;u=m.bytes}let d=u.length,g=this._eventSizeBytes[s];r=this._writeHeader(g+d,s,o),this._eventBytesView.setUint32(r,d),r+=4;let p=r+d;p>this._eventBytesAvailable&&console.error(`Event requires ${p} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,r,d).set(u),r+=d}break;default:break}return new Uint8Array(this._eventBytes,0,r)}_decode(){let t=0,r=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,r){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let u=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let g=this._decodeParameterId[o];return{type:r,time:s,data:{id:g,value:u,normalized:d}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let u=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let p=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:r,time:s,data:{currentBar:o,currentBarStarted:u,tempo:d,timeSigNumerator:g,timeSigDenominator:p,playing:h}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],u=0;for(;u<3;)o[u]=this._eventBytesView.getUint8(t),t+=1,u++;return{type:r,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let u=new Uint8Array(o);if(u.set(new Uint8Array(this._eventBytes,t,o)),t+=o,r==="wam-info"){let g={instanceId:new TextDecoder().decode(u)};return{type:r,time:s,data:g}}else return{type:r,time:s,data:{bytes:u}}}default:break}return!1}write(...t){let r=t.length,s=this._rb.availableWrite,o=0,u=0;for(;u<r;){let d=t[u],g=this._encode(d),p=g.byteLength,h=0;if(s>=p)p===0?o++:h=this._rb.push(g);else break;s-=h,u++}return u-o}read(){if(this._rb.empty)return[];let t=[],r=this._rb.availableRead,s=0;for(;r>0;){s=this._rb.pop(this._eventSizeArray),r-=s;let o=this._eventSizeView.getUint32(0),u=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(u),r-=s;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(r=>{let s=-1;r in this._parameterCodes?s=this._parameterCodes[r]:(s=this._generateParameterCode(),this._parameterCodes[r]=s),this._encodeParameterId[r]=s,this._decodeParameterId[s]=r})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(n.AudioWorkletProcessor){let i=n.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=a)}return a},Lt=hn,mn=(e,n,...a)=>{let i=`(${n.toString()})(${a.map(r=>JSON.stringify(r)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},Me=mn,fn=e=>{let n=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(n.AudioWorkletProcessor){let i=n.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=a)}return a},wn=fn,xn=e=>{let n=globalThis,a=(u,d)=>d===0?u:u**1.5**-d,i=(u,d)=>d===0?u:u**1.5**d,t=(u,d,g,p=0)=>a(d===0&&g===1?u:(u-d)/(g-d)||0,p),r=(u,d,g,p=0)=>d===0&&g===1?i(u,p):i(u,p)*(g-d)+d,s=(u,d,g)=>u>=d&&u<=g;class o{constructor(d,g={}){let{type:p,label:h,defaultValue:m,minValue:f,maxValue:w,discreteStep:k,exponent:v,choices:b,units:l}=g;p===void 0&&(p="float"),h===void 0&&(h=""),m===void 0&&(m=0),b===void 0&&(b=[]),p==="boolean"||p==="choice"?(k=1,f=0,b.length?w=b.length-1:w=1):(f===void 0&&(f=0),w===void 0&&(w=1),k===void 0&&(k=0),v===void 0&&(v=0),l===void 0&&(l=""));let S=`Param config error | ${d}: `;if(f>=w)throw Error(S.concat("minValue must be less than maxValue"));if(!s(m,f,w))throw Error(S.concat("defaultValue out of range"));if(k%1||k<0)throw Error(S.concat("discreteStep must be a non-negative integer"));if(k>0&&(f%1||w%1||m%1))throw Error(S.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(p==="choice"&&!b.length)throw Error(S.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=h,this.type=p,this.defaultValue=m,this.minValue=f,this.maxValue=w,this.discreteStep=k,this.exponent=v,this.choices=b,this.units=l}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return r(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(n.AudioWorkletProcessor){let u=n.webAudioModules.getModuleScope(e);u.WamParameterInfo||(u.WamParameterInfo=o)}return o},kn=xn,vn=e=>{let n=globalThis,a=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,u=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(a),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=s;this._discrete=!!d,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(u),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,u=t._tableReferences[s];if(u){let d=u.indexOf(o);d!==-1&&u.splice(d,1),u.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),u=this._tableKey,{id:d}=this.info;if(o!==u){if(t._tables[o]){let g=t._tableReferences[o];g?g.push(d):t._tableReferences[o]=[d]}else{let g=Math.abs(s);g=Math.pow(3-g,g*(g+2));let p=g===1,h=this._N,m=new Float32Array(h+1);if(p)for(let f=0;f<=h;++f)m[f]=f/h;else for(let f=0;f<=h;++f)m[f]=(f/h)**g;t._tables[o]=m,t._tableReferences[o]=[d]}this._removeTableReference(u),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let u=o-s,d=0,g=this._N-this._n;if(this._discrete||!g)d=u;else{if(g<u&&(d=Math.min(u-g,a),o-=d),o>s)if(this._inverted)for(let p=s;p<o;++p){let h=1-this._table[this._N-++this._n];this.values[p]=this._startValue+h*this._deltaValue}else for(let p=s;p<o;++p){let h=this._table[++this._n];this.values[p]=this._startValue+h*this._deltaValue}d>0&&(s=o,o+=d)}d>0&&(this.values.fill(this._endValue,s,o),this._filled+=d),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(n.AudioWorkletProcessor){let r=n.webAudioModules.getModuleScope(e);r.WamParameterInterpolator||(r.WamParameterInterpolator=t)}return t},yn=vn,_n=e=>{let n=globalThis,{AudioWorkletProcessor:a,webAudioModules:i}=n,t=n.webAudioModules.getModuleScope(e),{RingBuffer:r,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:u}=t;class d extends a{constructor(p){super();let{groupId:h,moduleId:m,instanceId:f,useSab:w}=p.processorOptions;if(!m)throw Error("must provide moduleId argument in processorOptions!");if(!f)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=m,this.instanceId=f,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!w&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...p){let h=0;for(;h<p.length;)this._eventQueue.push({id:0,event:p[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...p){i.emitEvents(this,...p)}clearEvents(){this._eventQueue=[]}process(p,h,m){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let f=this._getProcessingSlices(),w=0;for(;w<f.length;){let{range:k,events:v}=f[w],[b,l]=k,S=0;for(;S<v.length;)this._processEvent(v[S]),S++;this._interpolateParameterValues(b,l),this._process(b,l,p,h,m),w++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(p=>{let h=this._parameterInfo[p];this._parameterState[p]=new o(this._parameterInfo[p]),this._parameterInterpolators[p]=new u(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(p){if(p.data.request){let{id:h,request:m,content:f}=p.data,w={id:h,response:m},k=m.split("/"),v=k[0],b=k[1];if(w.content="error",v==="get")if(b==="parameterInfo"){let{parameterIds:l}=f;l.length||(l=Object.keys(this._parameterInfo));let S={},y=0;for(;y<l.length;){let M=l[y];S[M]=this._parameterInfo[M],y++}w.content=S}else if(b==="parameterValues"){let{normalized:l,parameterIds:S}=f;w.content=this._getParameterValues(l,S)}else b==="state"?w.content=this._getState():b==="compensationDelay"&&(w.content=this.getCompensationDelay());else if(v==="set"){if(b==="parameterValues"){let{parameterValues:l}=f;this._setParameterValues(l,!0),delete w.content}else if(b==="state"){let{state:l}=f;this._setState(l),delete w.content}}else if(v==="add"){if(b==="event"){let{event:l}=f;this._eventQueue.push({id:h,event:l}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(v==="remove"){if(b==="events"){let l=this._eventQueue.map(S=>S.id);this.clearEvents(),w.content=l}}else if(v==="connect"){if(b==="events"){let{wamInstanceId:l,output:S}=f;this._connectEvents(l,S),delete w.content}}else if(v==="disconnect"){if(b==="events"){let{wamInstanceId:l,output:S}=f;this._disconnectEvents(l,S),delete w.content}}else if(v==="initialize"){if(b==="processor")this._initialize(),this._initialized=!0,delete w.content;else if(b==="eventSab"){let{mainToAudioEventSab:l,audioToMainEventSab:S}=f;this._audioToMainEventSab=S,this._mainToAudioEventSab=l;let y=Object.keys(this._parameterInfo);this._eventWriter=new s(r,this._audioToMainEventSab,y),this._eventReader=new s(r,this._mainToAudioEventSab,y),this._eventSabReady=!0,delete w.content}}this.port.postMessage(w)}else p.data.destroy&&this.destroy()}_onTransport(p){console.error("_onTransport not implemented!")}_onMidi(p){console.error("_onMidi not implemented!")}_onSysex(p){console.error("_onMidi not implemented!")}_onMpe(p){console.error("_onMpe not implemented!")}_onOsc(p){console.error("_onOsc not implemented!")}_setState(p){p.parameterValues&&this._setParameterValues(p.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(p,h){let m={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let f=0;for(;f<h.length;){let w=h[f],k=this._parameterState[w];m[w]={id:w,value:p?k.normalizedValue:k.value,normalized:p},f++}return m}_setParameterValues(p,h){let m=Object.keys(p),f=0;for(;f<m.length;)this._setParameterValue(p[m[f]],h),f++}_setParameterValue(p,h){let{id:m,value:f,normalized:w}=p,k=this._parameterState[m];if(!k)return;w?k.normalizedValue=f:k.value=f;let v=this._parameterInterpolators[m];h?v.setEndValue(k.value):v.setStartValue(k.value)}_interpolateParameterValues(p,h){let m=Object.keys(this._parameterInterpolators),f=0;for(;f<m.length;)this._parameterInterpolators[m[f]].process(p,h),f++}_connectEvents(p,h){i.connectEvents(this.groupId,this.instanceId,p,h)}_disconnectEvents(p,h){if(typeof p>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,p,h)}_getProcessingSlices(){let p="add/event",{currentTime:h,sampleRate:m}=n,f={};this._eventQueueRequiresSort&&(this._eventQueue.sort((l,S)=>l.event.time-S.event.time),this._eventQueueRequiresSort=!1);let w=0;for(;w<this._eventQueue.length;){let{id:l,event:S}=this._eventQueue[w],y=S.time-h,M=y>0?Math.round(y*m):0;if(M<this._samplesPerQuantum)f[M]?f[M].push(S):f[M]=[S],l?this.port.postMessage({id:l,response:p}):this._eventSabReady?this._eventWriter.write(S):this.port.postMessage({event:S}),this._eventQueue.shift(),w=-1;else break;w++}let k=[],v=Object.keys(f);v[0]!=="0"&&(v.unshift("0"),f[0]=[]);let b=v.length-1;for(w=0;w<v.length;){let l=v[w],S=parseInt(l),y=w<b?parseInt(v[w+1]):this._samplesPerQuantum;k.push({range:[S,y],events:f[l]}),w++}return k}_processEvent(p){switch(p.type){case"wam-automation":this._setParameterValue(p.data,!0);break;case"wam-transport":this._onTransport(p.data);break;case"wam-midi":this._onMidi(p.data);break;case"wam-sysex":this._onSysex(p.data);break;case"wam-mpe":this._onMpe(p.data);break;case"wam-osc":this._onOsc(p.data);break;default:break}}_process(p,h,m,f,w){console.error("_process not implemented!")}}return n.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},En=_n,it=It(),st=Lt(),Dt=class extends AudioWorkletNode{static async addModules(e,n){let{audioWorklet:a}=e;await Me(a,It,n),await Me(a,Lt,n),await Me(a,bn,n),await Me(a,wn,n),await Me(a,kn,n),await Me(a,yn,n),await Me(a,En,n)}constructor(e,n){let{audioContext:a,groupId:i,moduleId:t,instanceId:r}=e;n.processorOptions={groupId:i,moduleId:t,instanceId:r,...n.processorOptions},super(a,t,n),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let n="get/parameterInfo",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:n,content:{parameterIds:e}})})}async getParameterValues(e,...n){let a="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{normalized:e,parameterIds:n}})})}async setParameterValues(e){let n="set/parameterValues",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:n,content:{parameterValues:e}})})}async getState(){let e="get/state",n=this._generateMessageId();return new Promise(a=>{this._pendingResponses[n]=a,this.port.postMessage({id:n,request:e})})}async setState(e){let n="set/state",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:n,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",n=this._generateMessageId();return new Promise(a=>{this._pendingResponses[n]=a,this.port.postMessage({id:n,request:e})})}addEventListener(e,n,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,n,a)}removeEventListener(e,n,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,n,a)}scheduleEvents(...e){let n=0,a=e.length;for(this._eventSabReady&&(n=this._eventWriter.write(...e));n<a;){let i=e[n],t="add/event",r=this._generateMessageId(),s=!1;new Promise((o,u)=>{this._pendingResponses[r]=o,this._pendingEvents[r]=()=>{s||u()},this.port.postMessage({id:r,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[r],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[r]}),n++}}async clearEvents(){let e="remove/events",n=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,n){let a="connect/events",i=this._generateMessageId();new Promise((t,r)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:n}})})}disconnectEvents(e,n){let a="disconnect/events",i=this._generateMessageId();new Promise((t,r)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:n}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",n=this._generateMessageId();return new Promise(a=>{this._pendingResponses[n]=a,this.port.postMessage({id:n,request:e})})}_onMessage(e){let{data:n}=e,{response:a,event:i,eventSab:t}=n;if(a){let{id:r,content:s}=n,o=this._pendingResponses[r];o&&(delete this._pendingResponses[r],o(s))}else if(t){this._useSab=!0;let{eventCapacity:r,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=st.getStorageForEventCapacity(it,r),this._audioToMainEventSab=st.getStorageForEventCapacity(it,r),this._eventWriter=new st(it,this._mainToAudioEventSab,s),this._eventReader=new st(it,this._audioToMainEventSab,s);let o="initialize/eventSab",u=this._generateMessageId();new Promise((d,g)=>{this._pendingResponses[u]=d,this.port.postMessage({id:u,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(p=>{this._onEvent(p)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:n}=e;this.dispatchEvent(new CustomEvent(n,{bubbles:!0,detail:e}))}};var re=e=>Math.max(0,Math.min(1,e)),pe=(e,n,a)=>e<n?n:e>a?a:e;function Ze(e,n){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=n,(document.head||document.documentElement).appendChild(a)),a}function Be(e,n){if(!Number.isFinite(n))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,r=o=>a===0?o:Math.pow(o,Math.pow(1.5,-a));if(i===0&&t===1)return re(r(n));let s=(n-i)/(t-i||1);return re(r(Number.isFinite(s)?s:0))}function ot(e,n){let a=re(n),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,r=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=g=>i===0?g:Math.pow(g,Math.pow(1.5,i)),o=t===0&&r===1?s(a):s(a)*(r-t)+t,u=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=o;return u>0&&(d=t+Math.round((o-t)/u)*u),pe(d,t,r)}function Rt(e,n){if(typeof e.format=="function")return e.format(n);if(e.type==="boolean")return n>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let u=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(n-u)]??String(Math.round(n))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,r=Math.abs(n),s=2;t>=500?s=0:t>=20||r>=100?s=1:t>=1?s=2:s=3;let o=n.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function Ut(e,n,a){!e||typeof e.setParameterValues!="function"||!n||Promise.resolve(e.setParameterValues({[n]:{id:n,value:a,normalized:!1}})).catch(()=>{})}function ut(e){let n=document.createElement("span");return n.textContent=e,n}var Mt=`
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
`,$t={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},We="#FF8800",jt="#FFB259",ct="#4ADE80";function Ge(e,n,a,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:n+Math.sin(t)*a}}function Kt(e,n,a,i,t){let r=Ge(e,n,a,i),s=Ge(e,n,a,t),o=Math.abs(t-i)>180?1:0;return`M ${r.x.toFixed(2)} ${r.y.toFixed(2)} A ${a} ${a} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Mn(e,n,a,i,t=0){let r=document.createElementNS("http://www.w3.org/2000/svg","svg");r.setAttribute("viewBox","0 0 100 100"),r.setAttribute("class","pp-wgk-knob-svg"),r.setAttribute("aria-hidden","true");let s=$t[e]||$t.obsidian,o=-135+re(t)*270,u=Ge(50,50,39.6,o),d=Ge(50,50,45.2,o),g=[];for(let p=0;p<=12;p++){let h=-135+270*p/12,m=p%2===0,f=Ge(50,50,m?45.5:46.2,h),w=Ge(50,50,m?49:48.2,h);g.push(`<line x1="${f.x.toFixed(2)}" y1="${f.y.toFixed(2)}" x2="${w.x.toFixed(2)}" y2="${w.y.toFixed(2)}" stroke="rgba(210,218,224,${m?.7:.36})" stroke-width="${m?1.5:1}" stroke-linecap="round"/>`)}return r.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${i}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${s[0]}"/>
        <stop offset="46%" stop-color="${s[1]}"/>
        <stop offset="100%" stop-color="${s[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${i}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${i}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${We}"/>
        <stop offset="62%" stop-color="${jt}"/>
        <stop offset="100%" stop-color="${ct}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${Kt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${u.x.toFixed(2)}" y1="${u.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${ct}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${ct}"/>
    </g>
  `,r}var Sn="riffbox-studio",An=3,gt="kv",lt=null;function Yt(){return lt||(lt=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let n=!1,a=i=>{n||(n=!0,e(i))};try{let i=indexedDB.open(Sn,An);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>a(i.result),i.onerror=()=>a(null),i.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),lt)}function St(e){return`pluginUserPresets:${e}`}function Jt(e){let n={};if(!e||typeof e!="object"||Array.isArray(e))return n;for(let[a,i]of Object.entries(e)){let t=Number(i);a&&Number.isFinite(t)&&(n[a]=t)}return n}function Xt(e){if(!Array.isArray(e))return[];let n=[],a=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let r=t,s=typeof r.name=="string"?r.name.trim().slice(0,32):"";if(!s)continue;let o=typeof r.id=="string"&&r.id?r.id:`p${i}`,u=o,d=1;for(;a.has(u);)d+=1,u=`${o}-${d}`;a.add(u);let g=Number.isFinite(Number(r.createdAt))?Number(r.createdAt):Date.now();n.push({id:u,name:s,createdAt:g,values:Jt(r.values)})}return n}function Zt(e){return`riffbox:${St(e)}`}function kt(e){try{let n=window.localStorage.getItem(Zt(e));return n?Xt(JSON.parse(n)):[]}catch{return[]}}function pt(e,n){try{return window.localStorage.setItem(Zt(e),JSON.stringify(n)),!0}catch{return!1}}async function Pn(e){let n=await Yt();return n?new Promise(a=>{try{let i=n.transaction(gt,"readonly").objectStore(gt).get(St(e));i.onsuccess=()=>a(Xt(i.result)),i.onerror=()=>a(kt(e))}catch{a(kt(e))}}):kt(e)}async function Fn(e,n){let a=await Yt();return a?new Promise(i=>{try{let t=a.transaction(gt,"readwrite");t.objectStore(gt).put(JSON.parse(JSON.stringify(n)),St(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(pt(e,n)),t.onabort=()=>i(pt(e,n))}catch{i(pt(e,n))}}):pt(e,n)}var Ot=new WeakMap,Je=null,qt=0;function Cn(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let n=Je;return n&&!n.node?(n.node=e,Ot.set(e,n),Je=null,n):Ot.get(e)??null}function en(e,n){if(!e)return;let a=Cn(e);a&&a.addControl(n)}function Vn(e){let n=[],a=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",r=t.toLowerCase();a.has(r)||(a.add(r),n.push({name:t,values:Jt(i.values)}))}return!a.has("init")&&!a.has("default")&&n.unshift({name:"Init",values:{}}),n}function Bn(e,n,a){let i=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Vn(a.presets),r=[],s=[],o="__custom",u=!1,d=!1,g="",p=document.createElement("div");p.className="pp-wgk-presetbar",p.setAttribute("role","group"),p.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let m=document.createElement("button");m.type="button",m.className="pp-wgk-preset-arrow pp-wgk-preset-next",m.textContent="\u25B6",m.title="Next preset",m.setAttribute("aria-label","Next preset");let f=document.createElement("span");f.className="pp-wgk-preset-pick";let w=document.createElement("select");w.className="pp-wgk-preset-select",w.setAttribute("aria-label","Preset"),w.title="Choose a factory or user preset",f.appendChild(w);let k=document.createElement("button");k.type="button",k.className="pp-wgk-preset-save",k.textContent="+ Save",k.title="Save the current knob positions as a custom preset",k.setAttribute("aria-label","Save current settings as a custom preset"),p.append(h,f,m,k);let v=document.createElement("form");v.className="pp-wgk-preset-form",v.hidden=!0;let b=document.createElement("input");b.type="text",b.className="pp-wgk-preset-input",b.maxLength=32,b.placeholder="Preset name",b.setAttribute("aria-label","New preset name"),b.autocomplete="off",b.spellcheck=!1;let l=document.createElement("button");l.type="submit",l.className="pp-wgk-preset-confirm",l.textContent="Save";let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-cancel",S.textContent="Cancel",v.append(b,l,S),n.append(p,v);let y=()=>[...t.map((P,A)=>({key:`f:${A}`,kind:"factory",name:P.name,values:P.values})),...r.map(P=>({key:`u:${P.id}`,kind:"user",name:P.name,values:P.values}))],M=()=>{let P=new Set,A=[];for(let D of s)P.has(D.paramId)||(P.add(D.paramId),A.push(D));return A},R=()=>{let P={};for(let A of M()){let D=A.getValue();Number.isFinite(D)&&(P[A.paramId]=D)}return P},L=(P,A)=>Object.prototype.hasOwnProperty.call(P,A.paramId)&&Number.isFinite(P[A.paramId])?P[A.paramId]:A.defaultValue,O=P=>{let A=M();if(A.length===0)return!1;for(let D of A){let F=D.getValue(),N=L(P.values,D);if(!Number.isFinite(F)||Math.abs(F-N)>Math.max(1e-4,Math.abs(N)*5e-4))return!1}return!0},V=()=>{let P=JSON.stringify([t.map(A=>A.name),r.map(A=>[A.id,A.name])]);if(P!==g){g=P,w.innerHTML="";let A=document.createElement("option");A.value="__custom",A.textContent="Custom",A.disabled=!0,w.appendChild(A);let D=document.createElement("optgroup");D.label="Factory Presets",t.forEach((N,$)=>{let ie=document.createElement("option");ie.value=`f:${$}`,ie.textContent=N.name,D.appendChild(ie)}),w.appendChild(D);let F=document.createElement("optgroup");if(F.label="User Saved Presets",r.length===0){let N=document.createElement("option");N.value="__none",N.textContent="No saved presets yet",N.disabled=!0,F.appendChild(N)}else r.forEach(N=>{let $=document.createElement("option");$.value=`u:${N.id}`,$.textContent=N.name,F.appendChild($)});w.appendChild(F)}w.value=o,w.value!==o&&(w.value="__custom")},C=()=>{if(d||u)return;let A=y().find(D=>O(D));o=A?A.key:"__custom",V()},_=(P,A,D)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:P,presetKind:A,values:{...D}}}))}catch{}},T=P=>{d=!0;try{let A=new Map;for(let D of M())A.set(D.paramId,L(P.values,D));for(let D of s){let F=A.get(D.paramId);if(F!==void 0)try{D.apply(F)}catch{}}}finally{d=!1}o=P.key,V(),_(P.name,P.kind,R())},q=P=>{let A=y();if(A.length===0)return;let D=A.findIndex($=>$.key===o),F=D<0?P>0?0:A.length-1:(D+P+A.length)%A.length;T(A[F]);let N=w.value;w.value=N};h.addEventListener("click",()=>q(-1)),m.addEventListener("click",()=>q(1)),w.addEventListener("change",()=>{let P=y().find(A=>A.key===w.value);P?T(P):V()});let ye="",Te=()=>{let P=y().find(D=>D.key===o),A=`My Preset ${r.length+1}`;P&&P.name.toLowerCase()!=="init"&&(A=`${P.name} Custom`),r.some(D=>D.name.toLowerCase()===A.toLowerCase())&&(A=`My Preset ${r.length+1}`),ye=A,b.value=A,v.hidden=!1,window.setTimeout(()=>{try{b.focus({preventScroll:!0}),b.select()}catch{}},0)},_e=()=>{v.hidden=!0},Ne=(P,A)=>{k.textContent=P,k.dataset.state=A?"saved":"error",window.setTimeout(()=>{u||(k.textContent="+ Save",delete k.dataset.state)},1300)},Ie=async()=>{let P=b.value.trim().slice(0,32)||ye||`My Preset ${r.length+1}`,A=R(),D=r.find($=>$.name.toLowerCase()===P.toLowerCase()),F="";if(D)D.values=A,D.createdAt=Date.now(),F=`u:${D.id}`;else{qt+=1;let $=`p${Date.now().toString(36)}${qt.toString(36)}`;r.push({id:$,name:P,values:A,createdAt:Date.now()}),F=`u:${$}`}let N=await Fn(i,r);u||(_e(),o=F,V(),Ne(N?"Saved":"Save failed",N),_(P,"user",A))};k.addEventListener("click",()=>{if(!v.hidden){_e();return}Te()}),S.addEventListener("click",()=>{_e();try{k.focus({preventScroll:!0})}catch{}}),b.addEventListener("keydown",P=>{P.key==="Escape"&&(P.preventDefault(),_e())}),v.addEventListener("submit",P=>{P.preventDefault(),Ie()});let ce=()=>{window.setTimeout(C,0)};e.addEventListener("pointerup",ce),e.addEventListener("keyup",ce),e.addEventListener("wheel",()=>window.setTimeout(C,30),{passive:!0});let Se={node:null,element:p,addControl:P=>{s.push(P)}};return Je=Se,V(),(async()=>{let P=await Pn(i);if(u)return;r=P;let A=y();o.startsWith("u:")&&!A.some(D=>D.key===o)&&(o="__custom"),V(),C()})(),{element:p,destroy:()=>{u=!0,Je===Se&&(Je=null),e.removeEventListener("pointerup",ce),e.removeEventListener("keyup",ce)}}}function tn(e){Ze("pp-wgk-base",Mt);let n=document.createElement("div");if(n.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&n.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let p=document.createElement("span");p.className=`pp-wgk-screw pp-wgk-screw--${g}`,n.appendChild(p)}let a=document.createElement("div");a.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let r=document.createElement("span");r.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(r,s),i.appendChild(t),a.appendChild(i),e.subtitle){let g=ut(e.subtitle);g.className="pp-wgk-subtitle",a.appendChild(g)}let o=Bn(n,a,e);n.appendChild(a);let u=null;e.tagline&&(u=document.createElement("div"),u.className="pp-wgk-tagline",u.textContent=e.tagline,n.appendChild(u));let d=document.createElement("div");return d.className="pp-wgk-body",n.appendChild(d),{root:n,body:d,header:a,titleEl:t,taglineEl:u,presetBar:o.element}}var vt=0;function Tn(e,n,a){e.dataset.paramId=n,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function Nn(e,n,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:n,value:a}}))}catch{}}function At(e,n,a,i={}){Ze("pp-wgk-base",Mt),vt+=1;let t={...n||{},id:n&&typeof n.id=="string"&&n.id||`param-${vt}`,minValue:Number.isFinite(n?.minValue)?n?.minValue:0,maxValue:Number.isFinite(n?.maxValue)?n?.maxValue:1,defaultValue:Number.isFinite(n?.defaultValue)?n?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let r=i.accent||We,s=i.size||70,o=i.cap||"obsidian",u=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":jt),d=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${s}px`),g.style.setProperty("--wgk-accent",r),i.showLabel!==!1){let _=ut(d.toUpperCase());_.className="pp-wgk-knob-label",_.title=d,g.appendChild(_)}let p=document.createElement("div");p.className="pp-wgk-knob-stage",p.tabIndex=0,p.setAttribute("role","slider"),p.setAttribute("aria-label",d);let h=Be(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),m=Mn(o,r,u,vt,h);p.appendChild(m),g.appendChild(p);let f=null;i.showValue!==!1&&(f=ut(""),f.className="pp-wgk-knob-value",g.appendChild(f));let w=m.querySelector(".pp-wgk-knob-arc"),k=m.querySelector(".pp-wgk-knob-arc-glow"),v=m.querySelector(".pp-wgk-knob-pointer"),b=document.createElement("span");b.className="pp-wgk-knob-aura",b.setAttribute("aria-hidden","true"),p.insertBefore(b,m),e&&qn(e,g,p,k,w,r);let l=Number(t.minValue),S=Number(t.maxValue),y=Number(t.defaultValue),M=ot(t,Be(t,Number.isFinite(a)?a:y)),R=()=>{let _=Be(t,M),T=-135+_*270;if(w&&k)if(_>.004){let q=Kt(50,50,41.5,-135,T);w.setAttribute("d",q),k.setAttribute("d",q),w.style.opacity="1",k.style.opacity="0.7"}else w.setAttribute("d",""),k.setAttribute("d","");v&&v.setAttribute("transform",`rotate(${T.toFixed(2)} 50 50)`),f&&(f.textContent=Rt(t,M)),p.setAttribute("aria-valuemin",String(l)),p.setAttribute("aria-valuemax",String(S)),p.setAttribute("aria-valuenow",String(M)),p.setAttribute("aria-valuetext",Rt(t,M))},L=(_,T=!1)=>{if(!Number.isFinite(_))return;let q=ot(t,Be(t,_));if(!T&&Math.abs(q-M)<1e-12){R();return}M=q,R(),T&&(i.onInput?i.onInput(M):Ut(e,t.id,M),Nn(g,t.id,M))},O=(_,T=!1)=>L(ot(t,re(_)),T),V=null;p.addEventListener("pointerdown",_=>{if(!(_.button!==void 0&&_.button!==0)){V={pointerId:_.pointerId,startY:_.clientY,startNorm:Be(t,M)};try{p.setPointerCapture(_.pointerId)}catch{}p.style.cursor="grabbing",p.focus({preventScroll:!0}),_.preventDefault()}}),p.addEventListener("pointermove",_=>{if(!V||V.pointerId!==_.pointerId)return;let T=_.shiftKey?480:150;O(V.startNorm+(V.startY-_.clientY)/T,!0)});let C=_=>{!V||_&&V.pointerId!==_.pointerId||(V=null,p.style.cursor="ns-resize")};return p.addEventListener("pointerup",C),p.addEventListener("pointercancel",C),p.addEventListener("lostpointercapture",C),p.addEventListener("wheel",_=>{_.preventDefault();let T=Be(t,M),q=(_.deltaY<0?1:-1)*(_.shiftKey?.008:.025);O(T+q,!0)},{passive:!1}),p.addEventListener("dblclick",()=>L(y,!0)),p.addEventListener("keydown",_=>{let T=Be(t,M);if(_.key==="ArrowUp"||_.key==="ArrowRight")T+=_.shiftKey?.1:.02;else if(_.key==="ArrowDown"||_.key==="ArrowLeft")T-=_.shiftKey?.1:.02;else if(_.key==="PageUp")T+=.1;else if(_.key==="PageDown")T-=.1;else if(_.key==="Home")T=0;else if(_.key==="End")T=1;else return;_.preventDefault(),O(T,!0)}),e&&en(e,{paramId:t.id,getValue:()=>M,apply:_=>L(_,!0),defaultValue:y}),Tn(g,t.id,_=>L(_,!1)),R(),{el:g,info:t,getValue:()=>M,setValue:L,setFromCode:_=>{Number.isFinite(_)&&(M=ot(t,Be(t,_)),R())}}}function Pt(e,n,a={}){Ze("pp-wgk-base",Mt);let i=a.accent||We,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${a.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let r=Math.max(1,a.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(r)),a.ariaLabel&&t.setAttribute("role","group"),a.ariaLabel&&t.setAttribute("aria-label",a.ariaLabel);let s=[],o=pe(Math.round(n),0,Math.max(0,e.length-1)),u=pe(Math.round(a.defaultIndex??n),0,Math.max(0,e.length-1)),d=()=>{s.forEach((p,h)=>{let m=h===o;p.setAttribute("aria-pressed",String(m)),p.style.borderColor=m?i:"",p.style.background=m?a.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",p.style.color=m?a.variant==="push"?"":"#ffffff":"",p.style.boxShadow=m&&a.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((p,h)=>{let m=document.createElement("button");m.type="button",m.className="pp-wgk-btn",m.title=p,m.setAttribute("aria-label",p);let f=ut(p);f.style.display="block",f.style.overflow="hidden",f.style.textOverflow="ellipsis",f.style.whiteSpace="nowrap",m.appendChild(f),m.addEventListener("click",()=>{o!==h&&(o=h,d(),a.onChange&&a.onChange(o))}),s.push(m),t.appendChild(m)});let g=(p,h=!1)=>{let m=pe(Math.round(p),0,Math.max(0,e.length-1));if(m===o){d();return}o=m,d(),h&&a.onChange&&a.onChange(o)};if(a.node&&a.paramId){let p=a.paramId;en(a.node,{paramId:p,getValue:()=>o,apply:h=>{let m=pe(Math.round(h),0,Math.max(0,e.length-1));g(m,!0),Ut(a.node,p,m)},defaultValue:u})}return d(),{el:t,getIndex:()=>o,setIndex:g}}var $e=32,ge=64,zt=new WeakMap;function In(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Gt(e,n=0,a=1){let i=Number(e);return Number.isFinite(i)?pe(i,n,a):n}function Wt(e){let n={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array($e),wave:new Float32Array(ge),active:!1,analyser:null,time:0};return{node:e,state:n,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Ln(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let n=e.node,a=null;try{if(n&&typeof n.getAnalyser=="function"){let i=n.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(a=i)}}catch{}if(!a)try{let i=n&&n.context;if(i&&typeof i.createAnalyser=="function"&&typeof n.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,n.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function Dn(e,n){if(n-e.meterAt<30)return;e.meterAt=n;let a=e.node,i=null;try{a&&typeof a.getMeterState=="function"&&(i=a.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,r=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let u of s){let d=Number(i[u]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let u of o){let d=Number(i[u]);Number.isFinite(d)&&d>=0&&(r=Math.max(r,Math.min(1.5,d)))}r===0&&t>0&&(r=Math.min(1,t*.85)),e.meterLevel=Gt(t),e.meterPeak=Gt(r)}function Rn(e,n){let a=e.state;if(e.lastSample>0&&n-e.lastSample<5)return a;let i=e.lastSample>0?pe((n-e.lastSample)/1e3,.004,.05):.016;e.lastSample=n,Ln(e),Dn(e,n);let t=0,r=0,s=0,o=0,u=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let v=e.timeFloat,b=0,l=0;for(let y=0;y<v.length;y++){let M=v[y];b+=M*M;let R=M<0?-M:M;R>l&&(l=R)}t=Math.sqrt(b/Math.max(1,v.length)),r=l;let S=Math.max(1,Math.floor(v.length/ge));for(let y=0;y<ge;y++)a.wave[y]=pe(v[Math.min(v.length-1,y*S)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let v=e.timeBytes,b=0,l=0;for(let y=0;y<v.length;y++){let M=(v[y]-128)/128;b+=M*M;let R=M<0?-M:M;R>l&&(l=R)}t=Math.sqrt(b/Math.max(1,v.length)),r=l;let S=Math.max(1,Math.floor(v.length/ge));for(let y=0;y<ge;y++)a.wave[y]=pe(((v[Math.min(v.length-1,y*S)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let v=e.freq.length,b=Math.max(2,Math.floor(v*.06)),l=Math.max(b+1,Math.floor(v*.28)),S=Math.max(l+1,Math.floor(v*.82)),y=(M,R)=>{let L=0,O=Math.min(v,R);for(let V=M;V<O;V++)L+=e.freq[V];return O>M?L/(O-M)/255:0};s=y(1,b),o=y(b,l),u=y(l,S);for(let M=0;M<$e;M++){let R=M/$e,L=(M+1)/$e,O=Math.max(1,Math.floor(1+Math.pow(R,1.8)*(v-2))),V=Math.max(O+1,Math.floor(1+Math.pow(L,1.8)*(v-2))),C=0;for(let _=O;_<Math.min(v,V);_++)C=Math.max(C,e.freq[_]);a.spectrum[M]=Math.pow(C/255,.82)}}}catch{}let g=re(Math.max(t*2.8,e.meterLevel));r=re(Math.max(r*1.35,e.meterPeak,g*.82));let p=g>.014||r>.03;if(!d)for(let v=0;v<$e;v++){let b=p?r*Math.pow(1-v/$e,.8)*(.55+.45*Math.sin(n*.004+v*.7)):0;a.spectrum[v]+=(Math.max(0,b)-a.spectrum[v])*.25}let h=pe(i*28,.05,.7),m=pe(i*6.5,.02,.25);a.level+=(g-a.level)*(g>a.level?h:m),a.rms=t,a.peak=Math.max(r,a.peak*Math.exp(-i*5.2)),a.bass+=(re(s*1.25)-a.bass)*(s>a.bass?.45:.16),a.mid+=(re(o*1.2)-a.mid)*(o>a.mid?.45:.16),a.high+=(re(u*1.35)-a.high)*(u>a.high?.45:.16),a.active=p,a.time=n/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let f=Math.max(0,r-e.prevPeak);e.prevPeak+=(r-e.prevPeak)*(r>e.prevPeak?.5:.06);let w=re(Math.max(f*2.2,(r-e.slowLevel*.55)*1.15));a.transient=w,w>.22&&n-e.lastKick>90&&(e.lastKick=n,e.kick=Math.max(e.kick,Math.min(1,w*1.15)),e.springVel+=w*6.5),e.kick*=Math.exp(-i*4.8);let k=p?a.level*.55+a.peak*.65:0;return e.springVel+=(k-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=re(Math.max(e.kick,e.spring*.55)),a}function $n(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=Wt(e);return a.triedAnalyser=!0,a}let n=zt.get(e);return n||(n=Wt(e),zt.set(e,n)),n}function Qt(e){let n=$n(e);return Rn(n,In())}var Ye=[],On=new WeakMap,Ht=new WeakMap,_t=new WeakMap,Xe=0,dt=0;function qn(e,n,a,i,t,r){Ye.push({node:e,el:n,stage:a,glowEl:i,arcEl:t,accent:r,deadFrames:0}),Hn()}function zn(e){let n=(e||We).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(n);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(n);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function yt(e,n){let[a,i,t]=zn(e);return`rgba(${a},${i},${t},${re(n).toFixed(3)})`}function Gn(e,n){if(!e||Ht.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",a.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let r={canvas:e,overlay:t,ctx:t.getContext("2d"),node:n.node,accent:n.accent,trails:[new Float32Array(ge),new Float32Array(ge),new Float32Array(ge)],deadFrames:0};n.overlayList.push(r),Ht.set(e,r)}function Wn(e,n,a,i){let t=_t.get(e);return t?t.node=n:(t={node:n,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},_t.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(r=>Gn(r,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(r=>r.canvas.isConnected&&r.overlay.isConnected),t}function Qn(e,n,a){let i=e.canvas,t=e.overlay,r=e.ctx;if(!r||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;r.clearRect(0,0,s,o);let u=a/1e3,d=n.level,g=n.peak,p=Math.min(1.4,n.spring),h=re(d*.62+p*.48+g*.18),m=We;e.trails.pop();let f=new Float32Array(ge);for(let y=0;y<ge;y++){let M=n.wave[y]||0,R=Math.sin(u*2.2+y*.36)*.14+Math.sin(u*3.7+y*.91)*.05;f[y]=M*(.35+g*.9+p*.35)+R*(n.active?.25:.55)}e.trails.unshift(f),e.trails.length>3&&(e.trails.length=3),r.save(),r.globalCompositeOperation="lighter";let w=o*.58,k=o*(.04+Math.min(.14,h*.1+g*.055));for(let y=e.trails.length-1;y>=0;y--){let M=e.trails[y],R=(.1+h*.32)*(1-y*.3);r.beginPath();for(let L=0;L<ge;L++){let O=L/(ge-1)*s,V=w+M[L]*k;L===0?r.moveTo(O,V):r.lineTo(O,V)}r.strokeStyle=yt(m,R),r.lineWidth=Math.max(.7,(.8+h*1.35)*(1-y*.2)*(s/480)),r.lineJoin="round",r.shadowColor=m,r.shadowBlur=4+g*8+p*5,r.stroke()}let v=$e,b=Math.max(1,s*.0035),l=Math.max(1.2,(s-b*(v-1))/v-b),S=o*(.06+Math.min(.2,h*.15+p*.06));for(let y=0;y<v;y++){let M=n.spectrum[y]||0;!n.active&&M<.01&&(M=.05+.05*Math.max(0,Math.sin(u*2.4+y*.55)));let R=Math.pow(re(M),.85)*(.35+h*.75),L=Math.max(1,R*S),O=y*(l+b),V=r.createLinearGradient(0,o,0,o-L);V.addColorStop(0,yt(We,.08+h*.18)),V.addColorStop(.65,yt(ct,.2+h*.3)),V.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),r.fillStyle=V,r.shadowColor=m,r.shadowBlur=2+g*5,r.fillRect(O,o-L,l,L)}r.restore()}function Et(e){Xe=0;let n=!1;for(let a=Ye.length-1;a>=0;a--){let i=Ye[a];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Ye.splice(a,1);continue}i.deadFrames=0,n=!0;let t=i.el.closest(".pp-wgk");t&&Wn(t,i.node,i.accent,e);let r=Qt(i.node),s=re(r.level*.52+r.peak*.42+r.kick*.55),o=pe(r.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||r.kick>.25),i.glowEl&&(i.glowEl.style.opacity=pe(.28+r.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}Ye.forEach(a=>{if(!a.el.isConnected)return;let i=a.el.closest(".pp-wgk");if(!i)return;let t=_t.get(i);if(!t)return;let r=Qt(t.node);i.style.setProperty("--wgk-level",r.level.toFixed(3)),i.style.setProperty("--wgk-peak",r.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",r.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(n=!0,Qn(s,r,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=On.get(s);if(!o)continue;let u=Number(s.dataset.ppSet||"0");e-u>160&&o.set(r.level,Math.max(r.peak,r.kick)),s.style.setProperty("--wgk-pulse",re(r.level*.5+r.kick*.7).toFixed(3))}}),n?(dt=0,Xe=requestAnimationFrame(Et)):(dt+=1,dt<40&&(Xe=requestAnimationFrame(Et)))}function Hn(){typeof requestAnimationFrame=="function"&&(Xe||(dt=0,Xe=requestAnimationFrame(Et)))}var bt="#a78bfa",nn={identifier:"com.riffbox.wam.mad-eq4",name:"PocketProd MAD EQ4",vendor:"PocketProd.",description:"Eight-band parametric and dynamic EQ with draggable nodes on a high-resolution live spectrum analyzer.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","eq","equalizer","parametric","dynamic"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Un=e=>{let n=globalThis,a=n.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=a,r=6.283185307179586,s=[60,180,500,1400,3600,7500,12e3,17e3],o=[1,0,0,2,0,0,0,0],u=(p,h,m)=>p<h?h:p>m?m:p,d=(p,h,m,f,w)=>{let k=u(h,20,w*.45),v=r*k/w,b=Math.cos(v),l=Math.sin(v),S=Math.max(.1,f),y=1,M=0,R=0,L=1,O=0,V=0,C=Math.pow(10,m/40);if(p===1||p===2){let T=l/2*Math.SQRT2,q=Math.sqrt(C);p===1?(y=C*(C+1-(C-1)*b+2*q*T),M=2*C*(C-1-(C+1)*b),R=C*(C+1-(C-1)*b-2*q*T),L=C+1+(C-1)*b+2*q*T,O=-2*(C-1+(C+1)*b),V=C+1+(C-1)*b-2*q*T):(y=C*(C+1+(C-1)*b+2*q*T),M=-2*C*(C-1+(C+1)*b),R=C*(C+1+(C-1)*b-2*q*T),L=C+1-(C-1)*b+2*q*T,O=2*(C-1-(C+1)*b),V=C+1-(C-1)*b-2*q*T)}else if(p===3||p===4){let T=u(S*.707,.3,6),q=l/(2*T);p===3?(y=(1+b)/2,M=-(1+b),R=y):(y=(1-b)/2,M=1-b,R=y),L=1+q,O=-2*b,V=1-q}else if(p===5){let T=l/(2*S);y=1,M=-2*b,R=1,L=1+T,O=-2*b,V=1-T}else{let T=l/(2*S);y=1+T*C,M=-2*b,R=1-T*C,L=1+T/C,O=-2*b,V=1-T/C}let _=1/L;return[y*_,M*_,R*_,O*_,V*_]};class g extends i{constructor(h){super(h),this._blocks=0,this._sr=48e3,this._coef=new Float32Array(40),this._active=new Uint8Array(8),this._type=new Uint8Array(8),this._dynMode=new Uint8Array(8),this._thresh=new Float32Array(8),this._z=new Float32Array(32),this._env=new Float32Array(8),this._envDb=new Float32Array(8),this._grDb=new Float32Array(8),this._grTarget=new Float32Array(8),this._dynGain=new Float32Array(8),this._outGain=1,this._blockCount=0}_generateWamParameterInfo(){let h={out:new t("out",{type:"float",label:"Output",defaultValue:0,minValue:0,maxValue:12,units:"dB"})};for(let m=0;m<8;m++){let f=`b${m}`,w=m+1;h[`${f}Freq`]=new t(`${f}Freq`,{type:"float",label:`Band ${w} Freq`,defaultValue:s[m],minValue:20,maxValue:2e4,exponent:.4,units:"Hz"}),h[`${f}Gain`]=new t(`${f}Gain`,{type:"float",label:`Band ${w} Gain`,defaultValue:0,minValue:-18,maxValue:18,units:"dB"}),h[`${f}Q`]=new t(`${f}Q`,{type:"float",label:`Band ${w} Q`,defaultValue:1,minValue:.2,maxValue:12,units:""}),h[`${f}Type`]=new t(`${f}Type`,{type:"choice",label:`Band ${w} Type`,defaultValue:o[m],minValue:0,maxValue:5,choices:["Bell","Low Shelf","High Shelf","Low Cut","High Cut","Notch"]}),h[`${f}Dyn`]=new t(`${f}Dyn`,{type:"choice",label:`Band ${w} Dynamic`,defaultValue:0,minValue:0,maxValue:2,choices:["Off","Comp","Expand"]}),h[`${f}Thresh`]=new t(`${f}Thresh`,{type:"float",label:`Band ${w} Threshold`,defaultValue:-24,minValue:-60,maxValue:0,units:"dB"}),h[`${f}On`]=new t(`${f}On`,{type:"boolean",label:`Band ${w} On`,defaultValue:m<4?1:0,minValue:0,maxValue:1,discreteStep:1})}return h}_initialize(){super._initialize();let h=n.sampleRate||48e3;this._sr=h,this._coef=new Float32Array(40),this._active=new Uint8Array(8),this._type=new Uint8Array(8),this._dynMode=new Uint8Array(8),this._thresh=new Float32Array(8),this._z=new Float32Array(32);for(let m=0;m<8;m++)this._env[m]=0,this._envDb[m]=-120,this._grDb[m]=0,this._grTarget[m]=0,this._dynGain[m]=1;this._outGain=1,this._blockCount=0,this._blocks=0}_process(h,m,f,w){let k=f[0],v=w[0];if(!v||v.length===0)return;let b=this._sr||n.sampleRate||48e3,l=this._parameterInterpolators,S=F=>l[F].values[h],y=this._coef,M=this._active,R=this._type,L=this._dynMode,O=this._thresh,V=this._z;for(let F=0;F<8;F++){let N=`b${F}`,$=S(`${N}On`)>=.5;if(M[F]=$?1:0,!$){V[F*4]=0,V[F*4+1]=0,V[F*4+2]=0,V[F*4+3]=0,this._env[F]=0,this._envDb[F]=-120,this._grDb[F]=0,this._grTarget[F]=0,this._dynGain[F]=1,L[F]=0;continue}let ie=u(Math.round(S(`${N}Type`)),0,5);R[F]=ie;let J=d(ie,S(`${N}Freq`),S(`${N}Gain`),S(`${N}Q`),b);y[F*5]=J[0],y[F*5+1]=J[1],y[F*5+2]=J[2],y[F*5+3]=J[3],y[F*5+4]=J[4],L[F]=u(Math.round(S(`${N}Dyn`)),0,2),O[F]=u(S(`${N}Thresh`),-60,0),L[F]===0&&(this._grTarget[F]=0,this._grDb[F]=0,this._dynGain[F]=1,this._envDb[F]=-120,this._env[F]=0)}this._outGain=Math.pow(10,u(S("out"),0,12)/20);let C=!!(k&&k.length>0),_=C?k.length:0,T=Math.min(2,v.length),q=C?k[0]:null,ye=C&&_>1?k[1]:q,Te=1-Math.exp(-1/(.008*b)),_e=1-Math.exp(-1/(.12*b)),Ne=1-Math.exp(-1/(.004*b)),Ie=this._outGain,ce=this._env,Se=this._envDb,Ae=this._grDb,P=this._grTarget,A=this._dynGain,D=0;for(let F=h;F<m;F++){let N=q?q[F]:0,$=ye?ye[F]:N;Number.isFinite(N)||(N=0),Number.isFinite($)||($=0);let ie=(D&15)===0;D++;for(let K=0;K<8;K++){if(!M[K])continue;let de=K*5,be=y[de],xe=y[de+1],oe=y[de+2],Le=y[de+3],Ue=y[de+4],Pe=K*4,ue=V[Pe],he=V[Pe+1],me=be*N+ue;ue=xe*N-Le*me+he,he=oe*N-Ue*me,V[Pe]=ue,V[Pe+1]=he;let Fe=Pe+2;ue=V[Fe],he=V[Fe+1];let ne=be*$+ue;ue=xe*$-Le*ne+he,he=oe*$-Ue*ne,V[Fe]=ue,V[Fe+1]=he;let fe=L[K];if(fe===0){N=me,$=ne;continue}let Ce=me<0?-me:me,Oe=ne<0?-ne:ne,qe=Ce>Oe?Ce:Oe,Ve=ce[K],je=qe>Ve?Ve+(qe-Ve)*Te:Ve+(qe-Ve)*_e;if(ce[K]=Number.isFinite(je)?je:0,ie){let nt=ce[K],Ee=20*Math.log10(nt+1e-9);Se[K]=Ee<-120?-120:Ee;let De=O[K],Re=0;fe===1?Ee>De&&(Re=-(Ee-De)*(1-1/3.5)):Ee<De&&(Re=-(De-Ee)*.6),Re=u(Re,-18,0),P[K]=Re}let we=A[K],ze=Math.pow(10,P[K]/20);we+=(ze-we)*Ne,Number.isFinite(we)||(we=1),A[K]=we,Ae[K]=20*Math.log10(we+1e-9),N=me*we,$=ne*we}let J=N*Ie,se=$*Ie;Number.isFinite(J)||(J=0),Number.isFinite(se)||(se=0),J=J>2?2:J<-2?-2:J,se=se>2?2:se<-2?-2:se,T>0&&(v[0][F]=J),T>1&&(v[1][F]=se)}if(this._blocks++,this._blocks>=6){this._blocks=0;let F=[];for(let N=0;N<8;N++)F.push({levelDb:M[N]&&L[N]!==0?this._envDb[N]:-120,grDb:M[N]&&L[N]!==0?u(this._grDb[N],-24,0):0});try{this.port.postMessage({__ppMeter:{bands:F}})}catch{}}}}if(!a.PocketProdMadEq4Processor){a.PocketProdMadEq4Processor=g;try{n.registerProcessor(e,g)}catch(p){console.warn(p)}}return g},mt=class extends Dt{static async addModules(n,a){await super.addModules(n,a),await Me(n.audioWorklet,Un,a)}constructor(n){super(n,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={bands:Array.from({length:8},()=>({levelDb:-120,grDb:0}))},this._analyser=null,this.port.addEventListener("message",a=>{let i=a.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}getAnalyser(){if(!this._analyser){let n=this.context.createAnalyser();n.fftSize=4096,n.smoothingTimeConstant=.8,n.minDecibels=-100,n.maxDecibels=-10,this.connect(n),this._analyser=n}return this._analyser}async setParameterValues(n){await super.setParameterValues(n);for(let a of Object.keys(n))this._onEvent({type:"wam-automation",data:n[a]})}async setState(n){if(await super.setState(n),n&&n.parameterValues)for(let a of Object.keys(n.parameterValues))this._onEvent({type:"wam-automation",data:n.parameterValues[a]})}},tt=6.283185307179586,ht=["#f87171","#fb923c","#fbbf24","#a3e635","#34d399","#22d3ee","#60a5fa","#c084fc"],jn=["Bell","Lo Shelf","Hi Shelf","Lo Cut","Hi Cut","Notch"],Ft=["Bell","Low Shelf","High Shelf","Low Cut","High Cut","Notch"],He=20,ft=2e4,rn=Math.log(ft/He),Qe=18,U=(e,n,a)=>e<n?n:e>a?a:e,Kn=e=>U(Math.log(U(e,He,ft)/He)/rn,0,1),et=e=>He*Math.exp(U(e,0,1)*rn),Yn=e=>e>=1e3?`${(e/1e3).toFixed(e>=1e4?1:2)} kHz`:`${Math.round(e)} Hz`;function Jn(e,n,a,i,t){let r=U(n,20,t*.45),s=tt*r/t,o=Math.cos(s),u=Math.sin(s),d=Math.max(.1,i),g=1,p=0,h=0,m=1,f=0,w=0,k=Math.pow(10,a/40);if(e===1||e===2){let b=u/2*Math.SQRT2,l=Math.sqrt(k);e===1?(g=k*(k+1-(k-1)*o+2*l*b),p=2*k*(k-1-(k+1)*o),h=k*(k+1-(k-1)*o-2*l*b),m=k+1+(k-1)*o+2*l*b,f=-2*(k-1+(k+1)*o),w=k+1+(k-1)*o-2*l*b):(g=k*(k+1+(k-1)*o+2*l*b),p=-2*k*(k-1+(k+1)*o),h=k*(k+1+(k-1)*o-2*l*b),m=k+1-(k-1)*o+2*l*b,f=2*(k-1-(k+1)*o),w=k+1-(k-1)*o-2*l*b)}else if(e===3||e===4){let b=U(d*.707,.3,6),l=u/(2*b);e===3?(g=(1+o)/2,p=-(1+o),h=g):(g=(1-o)/2,p=1-o,h=g),m=1+l,f=-2*o,w=1-l}else if(e===5){let b=u/(2*d);g=1,p=-2*o,h=1,m=1+b,f=-2*o,w=1-b}else{let b=u/(2*d);g=1+b*k,p=-2*o,h=1-b*k,m=1+b/k,f=-2*o,w=1-b/k}let v=1/m;return[g*v,p*v,h*v,f*v,w*v]}function an(e,n,a){let i=tt*U(n,1,a*.49)/a,t=Math.cos(i),r=Math.cos(2*i),s=e[0],o=e[1],u=e[2],d=e[3],g=e[4],p=s*s+o*o+u*u+2*(s*o+o*u)*t+2*s*u*r,h=1+d*d+g*g+2*(d+d*g)*t+2*g*r;return p<=1e-12||h<=1e-12?-60:10*Math.log10(p/h)}var Ct=class extends Nt{constructor(n,a){super(n,a),Object.assign(this._descriptor,nn)}async createAudioNode(){await mt.addModules(this.audioContext,this.moduleId);let n=new mt(this);return await n._initialize(),n}async createGui(){let n=this.audioNode,a={},i={};try{let[c,x]=await Promise.all([n.getParameterInfo(),n.getParameterValues(!1)]);a=c||{},i=x||{}}catch(c){console.warn("MAD EQ4 GUI could not read parameters",c)}let t=new Map;for(let c of Object.values(a)){if(!c||typeof c!="object")continue;let x=typeof c.id=="string"&&c.id?c.id:"";x&&t.set(x,{...c,id:x})}let r=(c,x=0)=>{let E=i[c]?.value;if(Number.isFinite(E))return E;let I=t.get(c)?.defaultValue;return Number.isFinite(I)?I:x},s=(c,x)=>{let E={[c]:{id:c,value:x,normalized:!1}};Promise.resolve(n.setParameterValues(E)).catch(()=>{})},o=[60,180,500,1400,3600,7500,12e3,17e3],u=[1,0,0,2,0,0,0,0],d=Array.from({length:8},(c,x)=>({freq:r(`b${x}Freq`,o[x]),gain:r(`b${x}Gain`,0),q:r(`b${x}Q`,1),type:U(Math.round(r(`b${x}Type`,u[x])),0,5),dyn:U(Math.round(r(`b${x}Dyn`,0)),0,2),thresh:r(`b${x}Thresh`,-24),on:r(`b${x}On`,x<4?1:0)>=.5})),g=0;Ze("pp-mad-gui-css",`
      .pp-mad-root { --wgk-ink:#eef1fb; --wgk-ink-soft:#8b92ad; --wgk-line:rgba(196,181,253,0.2); gap:7px; }
      .pp-mad-root .pp-wgk-head { padding:2px 4px 0; }
      .pp-mad-root .pp-wgk-title { font-size:19px; letter-spacing:0.05em; }
      .pp-mad-root .pp-wgk-kicker { color:#8b92ad; }
      .pp-mad-topline { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:2px 8px; min-width:0; padding:0 5px; font-family:"JetBrains Mono",ui-monospace,monospace; font-size:8px; line-height:1.35; }
      .pp-mad-count { flex:none; color:#c4b5fd; font-weight:700; white-space:nowrap; }
      .pp-mad-hint { min-width:0; color:#8087a3; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .pp-mad-graph-wrap { position:relative; width:100%; min-width:0; border-radius:16px; overflow:hidden; background:radial-gradient(110% 95% at 50% 0%, rgba(76,29,149,0.26), rgba(4,6,12,0.97) 72%); box-shadow:inset 0 0 0 1px rgba(167,139,250,0.13), inset 0 12px 30px rgba(0,0,0,0.42), 0 8px 20px rgba(0,0,0,0.35); }
      .pp-mad-graph-wrap::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(118deg, rgba(255,255,255,0.075), transparent 26%, transparent 72%, rgba(167,139,250,0.05)); }
      .pp-mad-canvas { display:block; width:100%; height:clamp(300px, 78vw, 372px); border:0; border-radius:0; background:transparent; touch-action:none; cursor:crosshair; }
      .pp-mad-pill { position:relative; z-index:4; width:calc(100% - 14px); margin:-20px auto 0; display:flex; flex-direction:column; gap:6px; min-width:0; padding:8px 9px; border-radius:16px; border:1px solid rgba(196,181,253,0.26); background:linear-gradient(180deg, rgba(23,21,40,0.9), rgba(8,9,18,0.95)); box-shadow:0 12px 28px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
      .pp-mad-pill-head { display:flex; flex-wrap:wrap; align-items:center; gap:4px 7px; min-width:0; }
      .pp-mad-band-dot { flex:none; width:8px; height:8px; border-radius:50%; }
      .pp-mad-band-title { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-family:"JetBrains Mono",ui-monospace,monospace; font-size:8.5px; font-weight:700; color:#f1eefe; }
      .pp-mad-on-btn { flex:none; min-width:46px; min-height:30px; padding:0 10px; border-radius:999px; border:1px solid rgba(255,255,255,0.14); background:rgba(255,255,255,0.05); color:#d7dce5; font-family:inherit; font-size:8px; font-weight:700; letter-spacing:0.1em; cursor:pointer; touch-action:manipulation; }
      .pp-mad-type-row .pp-wgk-btn { min-height:30px; padding:0 2px; font-size:7.5px; border-radius:7px; }
      .pp-mad-pill-grid { display:grid; grid-template-columns:minmax(0,0.88fr) minmax(0,1.12fr); gap:7px; align-items:start; min-width:0; }
      .pp-mad-dyn { display:flex; flex-direction:column; gap:3px; min-width:0; }
      .pp-mad-mini-label { font-size:7px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:#8b92ad; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-mad-dyn .pp-wgk-btn { min-height:29px; padding:0 2px; font-size:7.5px; border-radius:7px; }
      .pp-mad-sliders { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:4px 7px; min-width:0; }
      .pp-mad-slider { display:flex; flex-direction:column; gap:1px; min-width:0; }
      .pp-mad-slider-top { display:flex; align-items:baseline; justify-content:space-between; gap:4px; min-width:0; font-size:7.5px; line-height:1.25; }
      .pp-mad-slider-top span:first-child { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:700; color:#a5acc7; }
      .pp-mad-slider-top span:last-child { flex:none; white-space:nowrap; font-family:"JetBrains Mono",ui-monospace,monospace; color:#c4b5fd; }
      .pp-mad-slider input[type=range] { width:100%; min-width:0; height:24px; margin:0; cursor:pointer; touch-action:pan-y; }
      .pp-mad-meter-line { font-family:"JetBrains Mono",ui-monospace,monospace; font-size:7.5px; color:#8b92ad; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-mad-footer { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:9px; min-width:0; padding:0 4px 2px; }
      .pp-mad-chips { display:grid; grid-template-columns:repeat(8,minmax(0,1fr)); gap:3px; min-width:0; }
      .pp-mad-chip { min-width:0; min-height:34px; padding:0; border-radius:9px; border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.035); font-family:"JetBrains Mono",ui-monospace,monospace; font-size:9.5px; font-weight:700; color:#6f7890; cursor:pointer; touch-action:manipulation; }
      .pp-mad-out { width:62px; min-width:0; }
      .pp-mad-out .pp-wgk-knob-value { font-size:7.5px; padding:1px 3px; }
      @media (max-width: 330px) {
        .pp-mad-pill-grid { grid-template-columns:minmax(0,1fr); }
        .pp-mad-hint { white-space:normal; }
      }
    `);let p=tn({title:"MAD EQ4",subtitle:"8-BAND DYNAMIC EQ",variant:"glass",accent:bt,borderless:!0,screws:!1,brand:"PocketProd \xB7 Spectral EQ",presetId:nn.identifier,presets:[{name:"Vocal Air & Presence",values:{out:.5,b0Freq:85,b0Gain:0,b0Q:.7,b0Type:3,b0On:1,b1Freq:300,b1Gain:-2,b1Q:1.2,b1Type:0,b1On:1,b2Freq:2800,b2Gain:2.5,b2Q:.9,b2Type:0,b2On:1,b3Freq:11e3,b3Gain:4.5,b3Q:.7,b3Type:2,b3On:1,b4Freq:6500,b4Gain:-2.5,b4Q:2,b4Type:0,b4Dyn:1,b4Thresh:-32,b4On:1}},{name:"Mud Cut 300Hz",values:{out:0,b0Freq:32,b0Gain:0,b0Q:.7,b0Type:3,b0On:1,b1Freq:300,b1Gain:-5.5,b1Q:1.4,b1Type:0,b1On:1,b2Freq:900,b2Gain:.5,b2Q:1,b2Type:0,b2On:1,b3Freq:8e3,b3Gain:1.5,b3Q:.7,b3Type:2,b3On:1}},{name:"808 Sub Sculpt",values:{out:.5,b0Freq:26,b0Gain:0,b0Q:.7,b0Type:3,b0On:1,b1Freq:52,b1Gain:5,b1Q:1.2,b1Type:0,b1On:1,b2Freq:180,b2Gain:-2.5,b2Q:1.2,b2Type:0,b2On:1,b3Freq:2500,b3Gain:2,b3Q:1,b3Type:0,b3On:1}},{name:"De-Harsh",values:{out:0,b0Freq:85,b0Gain:0,b0Q:.7,b0Type:3,b0On:1,b1Freq:320,b1Gain:-1,b1Q:1.2,b1Type:0,b1On:1,b2Freq:3800,b2Gain:-4.5,b2Q:1.8,b2Type:0,b2Dyn:1,b2Thresh:-34,b2On:1,b3Freq:7200,b3Gain:-2.5,b3Q:2.2,b3Type:0,b3Dyn:1,b3Thresh:-36,b3On:1,b4Freq:12500,b4Gain:2,b4Q:.7,b4Type:2,b4On:1}},{name:"Drum Punch",values:{out:1.5,b0Freq:30,b0Gain:0,b0Q:.7,b0Type:3,b0On:1,b1Freq:75,b1Gain:3.5,b1Q:.8,b1Type:1,b1On:1,b2Freq:380,b2Gain:-3.5,b2Q:1.4,b2Type:0,b2On:1,b3Freq:4500,b3Gain:2.5,b3Q:1.2,b3Type:0,b3On:1,b4Freq:9e3,b4Gain:2.5,b4Q:.7,b4Type:2,b4On:1}},{name:"Warm Low End",values:{out:0,b0Freq:30,b0Gain:0,b0Q:.7,b0Type:3,b0On:1,b1Freq:95,b1Gain:2.5,b1Q:.7,b1Type:1,b1On:1,b2Freq:240,b2Gain:-1.5,b2Q:1,b2Type:0,b2On:1,b3Freq:900,b3Gain:-1,b3Q:1,b3Type:0,b3On:1,b4Freq:9e3,b4Gain:1.5,b4Q:.7,b4Type:2,b4On:1}},{name:"Broadcast Voice",values:{out:2,b0Freq:95,b0Gain:0,b0Q:.7,b0Type:3,b0On:1,b1Freq:200,b1Gain:-3,b1Q:1.1,b1Type:0,b1On:1,b2Freq:1300,b2Gain:1.5,b2Q:1,b2Type:0,b2On:1,b3Freq:7e3,b3Gain:2.5,b3Q:.7,b3Type:2,b3On:1,b4Freq:4200,b4Gain:-3,b4Q:2,b4Type:0,b4Dyn:1,b4Thresh:-30,b4On:1,b5Freq:7800,b5Gain:-4,b5Q:2.2,b5Type:0,b5Dyn:1,b5Thresh:-34,b5On:1}},{name:"Clean Low Cut",values:{out:0,b0Freq:100,b0Gain:0,b0Q:.7,b0Type:3,b0On:1,b1Freq:250,b1Gain:-1,b1Q:1.2,b1Type:0,b1On:1,b2Freq:12e3,b2Gain:1.5,b2Q:.7,b2Type:2,b2On:1}}]}),h=p.root;h.classList.add("pp-mad-root"),h.style.minWidth="0";let m=new Map;for(let c=0;c<8;c++)for(let x of["Freq","Gain","Q","Type","Dyn","Thresh","On"]){let E=`b${c}${x}`,I=t.get(E);I&&m.set(E,At(n,I,r(E),{accent:bt,label:`Band ${c+1} ${x}`,showLabel:!1,showValue:!1}))}let f=document.createElement("div");f.className="pp-mad-topline";let w=document.createElement("span");w.className="pp-mad-count",w.textContent="4 / 8 bands";let k=document.createElement("span");k.className="pp-mad-hint",k.textContent="Double-click: add node \xB7 drag: freq/gain \xB7 scroll/pinch: Q",f.append(w,k),p.body.appendChild(f);let v=document.createElement("div");v.className="pp-mad-graph-wrap";let b=document.createElement("canvas");b.className="pp-mad-canvas",b.setAttribute("aria-label","MAD EQ4 dark glass spectrum analyzer and EQ graph"),v.appendChild(b),p.body.appendChild(v);let l=b.getContext("2d"),S=0,y=!0,M="Double-click: add node \xB7 drag: freq/gain \xB7 scroll/pinch: Q",R=c=>{k.textContent=c,S&&window.clearTimeout(S),S=window.setTimeout(()=>{y&&(k.textContent=M)},1700)},L=document.createElement("div");L.className="pp-mad-pill";let O=document.createElement("div");O.className="pp-mad-pill-head";let V=document.createElement("span");V.className="pp-mad-band-dot";let C=document.createElement("span");C.className="pp-mad-band-title";let _=document.createElement("button");_.type="button",_.className="pp-mad-on-btn",_.addEventListener("click",()=>{let c=d[g];c.on=!c.on,s(`b${g}On`,c.on?1:0),J()}),O.append(V,C,_),L.appendChild(O);let T=Pt(jn,d[g].type,{variant:"segment",columns:6,accent:bt,ariaLabel:"Band filter type",onChange:c=>{let x=d[g];x.type=c,(c===3||c===4||c===5)&&(x.gain=0),s(`b${g}Type`,c),(c===3||c===4||c===5)&&s(`b${g}Gain`,0),J()}});T.el.classList.add("pp-mad-type-row"),T.el.querySelectorAll("button").forEach((c,x)=>{c.title=Ft[x]}),L.appendChild(T.el);let q=document.createElement("div");q.className="pp-mad-pill-grid";let ye=document.createElement("div");ye.className="pp-mad-dyn";let Te=document.createElement("span");Te.className="pp-mad-mini-label",Te.textContent="DYNAMIC";let _e=Pt(["Off","Comp","Expand"],d[g].dyn,{variant:"segment",columns:3,accent:"#f472b6",ariaLabel:"Band dynamic mode",onChange:c=>{d[g].dyn=c,s(`b${g}Dyn`,c),J()}});ye.append(Te,_e.el);let Ne=document.createElement("div");Ne.className="pp-mad-sliders";let Ie=(c,x,E,I,W,z)=>{let Q=document.createElement("div");Q.className="pp-mad-slider";let Y=document.createElement("div");Y.className="pp-mad-slider-top";let Z=document.createElement("span");Z.textContent=c;let le=document.createElement("span");Y.append(Z,le);let ee=document.createElement("input");return ee.type="range",ee.min=String(x),ee.max=String(E),ee.step=String(I),ee.setAttribute("aria-label",c),ee.style.accentColor=W,ee.addEventListener("input",()=>{let te=parseFloat(ee.value);Number.isFinite(te)&&z(te)}),Q.append(Y,ee),{el:Q,set(te,ke){document.activeElement!==ee&&(ee.value=String(te)),le.textContent=ke},setDisabled(te){ee.disabled=te,Q.style.opacity=te?"0.45":"1"}}},ce=Ie("Q",0,1e3,1,bt,c=>{let x=d[g];x.q=.2*Math.pow(12/.2,c/1e3),s(`b${g}Q`,Math.round(x.q*1e3)/1e3),$()}),Se=Ie("Threshold",-60,0,1,"#f472b6",c=>{let x=d[g];x.thresh=c,s(`b${g}Thresh`,c),$()});Ne.append(ce.el,Se.el),q.append(ye,Ne),L.appendChild(q);let Ae=document.createElement("div");Ae.className="pp-mad-meter-line",Ae.textContent="LEVEL \u2014 \xB7 GR 0.0 dB",L.appendChild(Ae),p.body.appendChild(L);let P=document.createElement("div");P.className="pp-mad-footer";let A=document.createElement("div");A.className="pp-mad-chips";let D=ht.map((c,x)=>{let E=document.createElement("button");return E.type="button",E.className="pp-mad-chip",E.textContent=String(x+1),E.setAttribute("aria-label",`Select band ${x+1}`),E.addEventListener("click",()=>{g=x,J()}),A.appendChild(E),E}),F=At(n,t.get("out"),r("out",0),{size:58,cap:"obsidian",accent:"#c084fc",format:c=>`+${c.toFixed(1)} dB`,label:"Output"}),N=document.createElement("div");N.className="pp-mad-out",N.appendChild(F.el),P.append(A,N),p.body.appendChild(P);let $=()=>{let c=d[g],x=ht[g];V.style.background=x,V.style.boxShadow=`0 0 8px ${x}`,C.textContent=`Band ${g+1} \xB7 ${Yn(c.freq)} \xB7 ${c.gain>=0?"+":""}${c.gain.toFixed(1)} dB \xB7 Q ${c.q.toFixed(2)}`,_.textContent=c.on?"ON":"OFF",_.style.borderColor=c.on?x:"rgba(255,255,255,0.14)",_.style.background=c.on?`color-mix(in srgb, ${x} 26%, rgba(8,10,18,0.8))`:"rgba(255,255,255,0.05)",_.style.color=c.on?"#ffffff":"#8d98ab",_.style.boxShadow=c.on?`0 0 10px color-mix(in srgb, ${x} 38%, transparent)`:"none",_.setAttribute("aria-pressed",String(c.on)),T.setIndex(c.type),_e.setIndex(c.dyn);let E=Math.round(Math.log(U(c.q,.2,12)/.2)/Math.log(12/.2)*1e3);ce.set(E,c.q.toFixed(2)),ce.setDisabled(!c.on),Se.set(c.thresh,`${c.thresh.toFixed(0)} dB`),Se.setDisabled(!c.on||c.dyn===0)},ie=()=>{let c=0;D.forEach((x,E)=>{let I=d[E];I.on&&c++;let W=ht[E];x.style.background=I.on?`color-mix(in srgb, ${W} 34%, rgba(10,12,20,0.7))`:"rgba(255,255,255,0.035)",x.style.borderColor=E===g?"#f2ede2":I.on?W:"rgba(255,255,255,0.09)",x.style.color=I.on?"#fff":"#5b6678",x.style.boxShadow=E===g?`0 0 12px ${W}, inset 0 1px 0 rgba(255,255,255,0.25)`:"none",x.setAttribute("aria-pressed",String(E===g)),x.title=`Band ${E+1}: ${I.on?Ft[I.type]:"off"}`}),w.textContent=`${c} / 8 bands`},J=()=>{ie(),$()};J();let se=typeof n.getAnalyser=="function"?n.getAnalyser():null,K=null,de=1,be=0,xe=0,oe={left:28,right:10,top:14,bottom:21},Le=0,Ue="",Pe=0,ue=()=>{let c=Math.max(10,be-oe.left-oe.right),x=Math.max(10,xe-oe.top-oe.bottom);return{x0:oe.left,y0:oe.top,w:c,h:x,fx:E=>oe.left+Kn(E)*c,fy:E=>oe.top+(Qe-U(E,-Qe,Qe))/(Qe*2)*x,dbInv:E=>Qe-(E-oe.top)/x*Qe*2}},he=()=>{let c=b.getBoundingClientRect(),x=Math.max(180,Math.round(c.width||b.clientWidth||340)),E=Math.max(180,Math.round(c.height||b.clientHeight||300)),I=Math.min(2,Math.max(1,window.devicePixelRatio||1));(x!==be||E!==xe||I!==de)&&(be=x,xe=E,de=I,b.width=Math.round(x*de),b.height=Math.round(E*de))},me=c=>c.type===3||c.type===4||c.type===5?0:U(c.gain,-18,18),Fe=()=>{if(!y)return;if(he(),!l){Le=requestAnimationFrame(Fe);return}l.setTransform(de,0,0,de,0,0),l.clearRect(0,0,be,xe);let c=ue(),x=n.context?.sampleRate||this.audioContext?.sampleRate||48e3,E=l.createRadialGradient(be*.5,-10,10,be*.5,-10,xe*.92);E.addColorStop(0,"rgba(124,58,237,0.2)"),E.addColorStop(.55,"rgba(34,211,238,0.045)"),E.addColorStop(1,"rgba(0,0,0,0)"),l.fillStyle=E,l.fillRect(0,0,be,xe),l.strokeStyle="rgba(167,139,250,0.035)",l.lineWidth=1,l.beginPath();for(let B=1.5;B<xe;B+=4)l.moveTo(0,B),l.lineTo(be,B);l.stroke(),l.save(),l.beginPath(),l.rect(c.x0,c.y0,c.w,c.h),l.clip(),l.font='600 7.5px "JetBrains Mono", ui-monospace, monospace',l.textBaseline="middle";for(let B=-18;B<=18;B+=9){let H=c.fy(B);l.strokeStyle=B===0?"rgba(255,255,255,0.17)":"rgba(255,255,255,0.055)",l.lineWidth=B===0?1.2:1,l.beginPath(),l.moveTo(c.x0,H),l.lineTo(c.x0+c.w,H),l.stroke(),l.fillStyle=B===0?"#c4b5fd":"#5d6780",l.textAlign="right",l.fillText(`${B>0?"+":""}${B}`,c.x0-5,H)}let I=[50,100,200,500,1e3,2e3,5e3,1e4];for(let B of I){let H=c.fx(B);l.strokeStyle="rgba(255,255,255,0.045)",l.lineWidth=1,l.beginPath(),l.moveTo(H,c.y0),l.lineTo(H,c.y0+c.h),l.stroke(),(B===100||B===1e3||B===1e4)&&(l.fillStyle="#6e7890",l.textAlign="center",l.textBaseline="top",l.font='600 7.5px "JetBrains Mono", ui-monospace, monospace',l.fillText(B>=1e3?`${B/1e3}k`:`${B}`,H,c.y0+c.h+5))}if(se){(!K||K.length!==se.frequencyBinCount)&&(K=new Uint8Array(se.frequencyBinCount)),se.getByteFrequencyData(K);let B=K.length,H=x/2,j=[];for(let G=0;G<=c.w;G+=2){let Ke=et(G/c.w)/H*(B-1),ve=Math.floor(Ke),ln=Ke-ve,Tt=K[Math.min(B-1,Math.max(0,ve))]||0,pn=K[Math.min(B-1,Math.max(0,ve+1))]||0,cn=(Tt+(pn-Tt)*ln)/255;j.push({x:c.x0+G,y:c.y0+c.h-Math.pow(cn,1.12)*c.h})}l.beginPath(),l.moveTo(c.x0,c.y0+c.h);for(let G of j)l.lineTo(G.x,G.y);l.lineTo(c.x0+c.w,c.y0+c.h),l.closePath();let X=l.createLinearGradient(0,c.y0,0,c.y0+c.h);X.addColorStop(0,"rgba(167,139,250,0.42)"),X.addColorStop(.45,"rgba(56,189,248,0.2)"),X.addColorStop(1,"rgba(34,211,238,0.02)"),l.fillStyle=X,l.fill();let ae=l.createLinearGradient(c.x0,0,c.x0+c.w,0);ae.addColorStop(0,"#22d3ee"),ae.addColorStop(.36,"#818cf8"),ae.addColorStop(.68,"#e879f9"),ae.addColorStop(1,"#fbbf24"),l.save(),l.shadowColor="rgba(167,139,250,0.75)",l.shadowBlur=14,l.strokeStyle=ae,l.lineWidth=2.1,l.lineJoin="round",l.beginPath();for(let G=0;G<j.length;G++)G===0?l.moveTo(j[G].x,j[G].y):l.lineTo(j[G].x,j[G].y);l.stroke(),l.restore(),l.strokeStyle="rgba(255,255,255,0.3)",l.lineWidth=.7,l.beginPath();for(let G=0;G<j.length;G++)G===0?l.moveTo(j[G].x,j[G].y):l.lineTo(j[G].x,j[G].y);l.stroke()}let W=[];for(let B=0;B<8;B++)d[B].on&&W.push(B);let z=W.map(B=>{let H=d[B];return Jn(H.type,H.freq,H.gain,H.q,x)}),Q=c.fy(0);l.beginPath(),l.moveTo(c.x0,Q);for(let B=0;B<=c.w;B+=2){let H=et(B/c.w),j=0;for(let X=0;X<z.length;X++)j+=an(z[X],H,x);l.lineTo(c.x0+B,c.fy(j))}l.lineTo(c.x0+c.w,Q),l.closePath();let Y=l.createLinearGradient(0,c.y0,0,c.y0+c.h);Y.addColorStop(0,"rgba(196,181,253,0.22)"),Y.addColorStop(.5,"rgba(129,140,248,0.1)"),Y.addColorStop(1,"rgba(34,211,238,0.03)"),l.fillStyle=Y,l.fill(),l.save(),l.shadowColor="rgba(196,181,253,0.75)",l.shadowBlur=10,l.strokeStyle="#ede9fe",l.lineWidth=2,l.lineJoin="round",l.beginPath();let Z=!1;for(let B=0;B<=c.w;B+=2){let H=et(B/c.w),j=0;for(let ae=0;ae<z.length;ae++)j+=an(z[ae],H,x);let X=c.fy(j);Z?l.lineTo(c.x0+B,X):(l.moveTo(c.x0+B,X),Z=!0)}l.stroke(),l.restore(),l.restore();let le=typeof n.getMeterState=="function"?n.getMeterState():null,ee=le&&Array.isArray(le.bands)?le.bands:null;for(let B=0;B<8;B++){let H=d[B];if(!H.on)continue;let j=ht[B],X=c.fx(H.freq),ae=c.fy(me(H)),G=B===g,rt=ee?ee[B]:null,Ke=rt&&Number.isFinite(rt.grDb)?rt.grDb:0;if(G){l.strokeStyle=j,l.globalAlpha=.18,l.lineWidth=1,l.beginPath(),l.moveTo(X,c.y0),l.lineTo(X,c.y0+c.h),l.stroke(),l.globalAlpha=1;let ve=l.createRadialGradient(X,ae,2,X,ae,30);ve.addColorStop(0,"rgba(255,255,255,0.26)"),ve.addColorStop(.42,j),ve.addColorStop(1,"rgba(0,0,0,0)"),l.save(),l.globalAlpha=.33,l.fillStyle=ve,l.beginPath(),l.arc(X,ae,30,0,tt),l.fill(),l.restore()}if(Ke<-.1){let ve=Math.max(-18,Ke);l.beginPath(),l.arc(X,ae,15,Math.PI*.25,Math.PI*.25+Math.PI*1.5*(-ve/18)),l.strokeStyle=H.dyn===2?"#22d3ee":"#f472b6",l.lineWidth=3,l.lineCap="round",l.stroke()}l.save(),l.shadowColor=j,l.shadowBlur=G?18:8,l.beginPath(),l.arc(X,ae,G?12:10.5,0,tt),l.fillStyle=j,l.fill(),l.restore(),l.lineWidth=G?2.8:1.4,l.strokeStyle=G?"#ffffff":"rgba(0,0,0,0.55)",l.beginPath(),l.arc(X,ae,G?12:10.5,0,tt),l.stroke(),l.fillStyle="#080b12",l.font='700 9.5px "JetBrains Mono", ui-monospace, monospace',l.textAlign="center",l.textBaseline="middle",l.fillText(String(B+1),X,ae+.5)}let te=ee?ee[g]:null,ke=d[g],wt=ke.dyn!==0&&ke.on,sn=wt&&te&&Number.isFinite(te.levelDb)&&te.levelDb>-119?`${te.levelDb.toFixed(1)} dB`:"\u2014",on=wt&&te&&Number.isFinite(te.grDb)?`${te.grDb<=-.05?"":"+"}${te.grDb.toFixed(1)} dB`:"0.0 dB",xt=`LEVEL ${sn} \xB7 GR ${on} \xB7 ${ke.on?Ft[ke.type].toUpperCase():"BAND OFF"}`;if(xt!==Ue&&(Ue=xt,Ae.textContent=xt,Ae.style.color=wt&&(te?.grDb??0)<-.1?ke.dyn===2?"#67e8f9":"#f9a8d4":"#8b92ad"),Pe++,Pe%18===0){let H=`${d.reduce((j,X)=>j+(X.on?1:0),0)} / 8 bands`;w.textContent!==H&&(w.textContent=H)}Le=requestAnimationFrame(Fe)},ne=new Map,fe=-1,Ce=0,Oe=c=>{let x=b.getBoundingClientRect();return{x:c.clientX-x.left,y:c.clientY-x.top}},qe=(c,x)=>{let E=ue(),I=-1,W=18;for(let z=0;z<8;z++){let Q=d[z];if(!Q.on)continue;let Y=E.fx(Q.freq)-c,Z=E.fy(me(Q))-x,le=Math.sqrt(Y*Y+Z*Z);le<=W&&(W=le,I=z)}return I},Ve=()=>{let c=Array.from(ne.values());if(c.length<2)return 0;let x=c[0].x-c[1].x,E=c[0].y-c[1].y;return Math.sqrt(x*x+E*E)},je=c=>{if(c.button!==void 0&&c.button!==0&&c.pointerType==="mouse")return;let x=Oe(c);ne.set(c.pointerId,x);try{b.setPointerCapture(c.pointerId)}catch{}if(ne.size>=2){fe=-1,Ce=Ve();return}let E=qe(x.x,x.y);E>=0&&(g=E,fe=E,J())},we=c=>{if(!ne.has(c.pointerId))return;let x=Oe(c);if(ne.set(c.pointerId,x),ne.size>=2){let z=Ve();if(Ce>1&&z>1){let Q=d[g];if(Q.on){let Y=Math.pow(z/Ce,1.5);Q.q=U(Q.q*Y,.2,12),Ce=z,s(`b${g}Q`,Math.round(Q.q*1e3)/1e3),$(),ie()}}return}if(fe<0)return;let E=d[fe];if(!E.on)return;let I=ue(),W=et(U((x.x-oe.left)/I.w,0,1));if(E.freq=U(W,He,ft),s(`b${fe}Freq`,Math.round(E.freq*10)/10),E.type===0||E.type===1||E.type===2){let z=I.dbInv(x.y);E.gain=Math.round(U(z,-18,18)*10)/10,s(`b${fe}Gain`,E.gain)}else E.gain=0;fe===g&&$(),ie()},ze=c=>{ne.delete(c.pointerId),ne.size<2&&(Ce=0),ne.size===0&&(fe=-1);try{b.hasPointerCapture?.(c.pointerId)&&b.releasePointerCapture(c.pointerId)}catch{}},nt=c=>{c.preventDefault();let x=d[g];if(!x.on)return;let E=c.deltaY||0;if(E===0)return;let I=Math.exp(-U(E,-300,300)*.0016);x.q=U(x.q*I,.2,12),s(`b${g}Q`,Math.round(x.q*1e3)/1e3),$(),ie()},Ee=c=>{c.preventDefault();let x=Oe(c),E=qe(x.x,x.y),I=ue();if(E>=0){g=E,J();return}let W=d.findIndex(Q=>!Q.on);if(W<0){let Q=0,Y=1/0;for(let Z=0;Z<8;Z++){let le=d[Z];if(!le.on)continue;let ee=I.fx(le.freq)-x.x,te=I.fy(me(le))-x.y,ke=ee*ee+te*te;ke<Y&&(Y=ke,Q=Z)}g=Q,J(),R("ALL 8 BANDS ARE ON");return}let z=d[W];z.on=!0,z.type=0,z.dyn=0,z.q=1,z.freq=Math.round(U(et(U((x.x-oe.left)/I.w,0,1)),He,ft)),z.gain=Math.round(U(I.dbInv(x.y),-18,18)*10)/10,g=W,s(`b${W}On`,1),s(`b${W}Type`,0),s(`b${W}Dyn`,0),s(`b${W}Q`,1),s(`b${W}Freq`,z.freq),s(`b${W}Gain`,z.gain),J(),R(`BAND ${W+1} ADDED`)};b.addEventListener("pointerdown",je),b.addEventListener("pointermove",we),b.addEventListener("pointerup",ze),b.addEventListener("pointercancel",ze),b.addEventListener("wheel",nt,{passive:!1}),b.addEventListener("dblclick",Ee);let De=c=>c.preventDefault();b.addEventListener("contextmenu",De);let Re=/^b(\d)(Freq|Gain|Q|Type|Dyn|Thresh|On)$/,Vt=c=>{let x=c&&c.detail&&c.detail.data;if(!x||!x.id)return;let E=t.get(x.id),I=Number(x.value);if(!Number.isFinite(I)||!E)return;x.normalized&&(I=E.minValue+I*(E.maxValue-E.minValue));let W=m.get(x.id);if(W&&W.setFromCode(I),x.id==="out"){F.setFromCode(I);return}let z=Re.exec(x.id);if(!z)return;let Q=Number(z[1]),Y=z[2];if(!(Q>=0&&Q<8))return;let Z=d[Q];Y==="Freq"?Z.freq=U(I,20,2e4):Y==="Gain"?Z.gain=U(I,-18,18):Y==="Q"?Z.q=U(I,.2,12):Y==="Type"?Z.type=U(Math.round(I),0,5):Y==="Dyn"?Z.dyn=U(Math.round(I),0,2):Y==="Thresh"?Z.thresh=U(I,-60,0):Y==="On"&&(Z.on=I>=.5),ie(),Q===g&&$()};n.addEventListener("wam-automation",Vt);let Bt=()=>he();window.addEventListener("resize",Bt);let at=null;return typeof ResizeObserver<"u"&&(at=new ResizeObserver(()=>he()),at.observe(b)),Le=requestAnimationFrame(Fe),h.disconnectGui=()=>{if(y&&(y=!1,cancelAnimationFrame(Le),S&&window.clearTimeout(S),window.removeEventListener("resize",Bt),at&&at.disconnect(),b.removeEventListener("pointerdown",je),b.removeEventListener("pointermove",we),b.removeEventListener("pointerup",ze),b.removeEventListener("pointercancel",ze),b.removeEventListener("wheel",nt),b.removeEventListener("dblclick",Ee),b.removeEventListener("contextmenu",De),n.removeEventListener("wam-automation",Vt),se))try{n.disconnect(se)}catch{}},h}destroyGui(n){n&&typeof n.disconnectGui=="function"&&n.disconnectGui(),n&&typeof n.remove=="function"&&n.remove()}};export{Ct as default};
