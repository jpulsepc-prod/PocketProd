var mt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Ge=mt,bt=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,o),t.length),c=Math.min(this._storageCapacity()-o,l),d=l-c;return this._copy(t,0,this.storage,o,c),this._copy(t,c,this.storage,0,d),Atomics.store(this.write_ptr,0,(o+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let l=!Number.isInteger(t),c=Math.min(this._availableRead(n,o),l?t.length:t);if(l){let d=Math.min(this._storageCapacity()-n,c),g=c-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,g)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,l,c){for(let d=0;d<c;d++)o[l+d]=t[n+d]}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=a)}return a},Ue=bt,ft=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,l=void 0){if(l===void 0?l=a.DefaultArrayCapacity:l=Math.max(l,a.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*l;return t.getStorageForCapacity(c,o)}constructor(t,n,o,l,c=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=a.DefaultArrayCapacity:c=Math.max(c,a.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=a)}return a},wt=ft;var xt=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent);let l=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,o,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,g)=>{let p=0;switch(d){case"wam-automation":p=a.WamAutomationEventBytes;break;case"wam-transport":p=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":p=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":p=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=p,this._encodeEventType[d]=g,this._decodeEventType[g]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,l===void 0?l=a.DefaultExtraBytesPerEvent:l=Math.max(l,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(o)?o:-1),l+=8,l}_encode(t){let n=0,{type:o,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:d}=t,g=this._encodeParameterId[d.id],{value:p,normalized:h}=d;this._eventBytesView.setUint16(n,g),n+=2,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:d}=t,{currentBar:g,currentBarStarted:p,tempo:h,timeSigNumerator:x,timeSigDenominator:f,playing:m}=d;this._eventBytesView.setUint32(n,g),n+=4,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setFloat64(n,h),n+=8,this._eventBytesView.setUint8(n,x),n+=1,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:d}=t,{bytes:g}=d,p=0;for(;p<3;)this._eventBytesView.setUint8(n,g[p]),n+=1,p++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:x}=t;c=new TextEncoder().encode(x.instanceId)}else{let{data:x}=t;c=x.bytes}let d=c.length,g=this._eventSizeBytes[o];n=this._writeHeader(g+d,o,l),this._eventBytesView.setUint32(n,d),n+=4;let p=n+d;p>this._eventBytesAvailable&&console.error(`Event requires ${p} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(c),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let g=this._decodeParameterId[l];return{type:n,time:o,data:{id:g,value:c,normalized:d}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let p=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:l,currentBarStarted:c,tempo:d,timeSigNumerator:g,timeSigDenominator:p,playing:h}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],c=0;for(;c<3;)l[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:o,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(l);if(c.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let g={instanceId:new TextDecoder().decode(c)};return{type:n,time:o,data:g}}else return{type:n,time:o,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,l=0,c=0;for(;c<n;){let d=t[c],g=this._encode(d),p=g.byteLength,h=0;if(o>=p)p===0?l++:h=this._rb.push(g);else break;o-=h,c++}return c-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let l=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,l-4);o=this._rb.pop(c),n-=o;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=a)}return a},qe=xt,kt=(e,r,...a)=>{let s=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},le=kt,vt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=a)}return a},yt=vt,_t=e=>{let r=globalThis,a=(c,d)=>d===0?c:c**1.5**-d,s=(c,d)=>d===0?c:c**1.5**d,t=(c,d,g,p=0)=>a(d===0&&g===1?c:(c-d)/(g-d)||0,p),n=(c,d,g,p=0)=>d===0&&g===1?s(c,p):s(c,p)*(g-d)+d,o=(c,d,g)=>c>=d&&c<=g;class l{constructor(d,g={}){let{type:p,label:h,defaultValue:x,minValue:f,maxValue:m,discreteStep:E,exponent:w,choices:_,units:i}=g;p===void 0&&(p="float"),h===void 0&&(h=""),x===void 0&&(x=0),_===void 0&&(_=[]),p==="boolean"||p==="choice"?(E=1,f=0,_.length?m=_.length-1:m=1):(f===void 0&&(f=0),m===void 0&&(m=1),E===void 0&&(E=0),w===void 0&&(w=0),i===void 0&&(i=""));let M=`Param config error | ${d}: `;if(f>=m)throw Error(M.concat("minValue must be less than maxValue"));if(!o(x,f,m))throw Error(M.concat("defaultValue out of range"));if(E%1||E<0)throw Error(M.concat("discreteStep must be a non-negative integer"));if(E>0&&(f%1||m%1||x%1))throw Error(M.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(p==="choice"&&!_.length)throw Error(M.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=h,this.type=p,this.defaultValue=x,this.minValue=f,this.maxValue=m,this.discreteStep=E,this.exponent=w,this.choices=_,this.units=i}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(r.AudioWorkletProcessor){let c=r.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=l)}return l},Et=_t,Mt=e=>{let r=globalThis,a=128,s="0_0";class t{static _tables;static _tableReferences;constructor(o,l,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(a),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=o;this._discrete=!!d,this._N=this._discrete?0:l,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===s)return;let{id:l}=this.info,c=t._tableReferences[o];if(c){let d=c.indexOf(l);d!==-1&&c.splice(d,1),c.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,o].join("_"),c=this._tableKey,{id:d}=this.info;if(l!==c){if(t._tables[l]){let g=t._tableReferences[l];g?g.push(d):t._tableReferences[l]=[d]}else{let g=Math.abs(o);g=Math.pow(3-g,g*(g+2));let p=g===1,h=this._N,x=new Float32Array(h+1);if(p)for(let f=0;f<=h;++f)x[f]=f/h;else for(let f=0;f<=h;++f)x[f]=(f/h)**g;t._tables[l]=x,t._tableReferences[l]=[d]}this._removeTableReference(c),this._skew=o,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(o,l=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,l){if(this.done)return;let c=l-o,d=0,g=this._N-this._n;if(this._discrete||!g)d=c;else{if(g<c&&(d=Math.min(c-g,a),l-=d),l>o)if(this._inverted)for(let p=o;p<l;++p){let h=1-this._table[this._N-++this._n];this.values[p]=this._startValue+h*this._deltaValue}else for(let p=o;p<l;++p){let h=this._table[++this._n];this.values[p]=this._startValue+h*this._deltaValue}d>0&&(o=l,l+=d)}d>0&&(this.values.fill(this._endValue,o,l),this._filled+=d),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},St=Mt,Pt=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:s}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:l,WamParameterInterpolator:c}=t;class d extends a{constructor(p){super();let{groupId:h,moduleId:x,instanceId:f,useSab:m}=p.processorOptions;if(!x)throw Error("must provide moduleId argument in processorOptions!");if(!f)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=x,this.instanceId=f,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...p){let h=0;for(;h<p.length;)this._eventQueue.push({id:0,event:p[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...p){s.emitEvents(this,...p)}clearEvents(){this._eventQueue=[]}process(p,h,x){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let f=this._getProcessingSlices(),m=0;for(;m<f.length;){let{range:E,events:w}=f[m],[_,i]=E,M=0;for(;M<w.length;)this._processEvent(w[M]),M++;this._interpolateParameterValues(_,i),this._process(_,i,p,h,x),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(p=>{let h=this._parameterInfo[p];this._parameterState[p]=new l(this._parameterInfo[p]),this._parameterInterpolators[p]=new c(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(p){if(p.data.request){let{id:h,request:x,content:f}=p.data,m={id:h,response:x},E=x.split("/"),w=E[0],_=E[1];if(m.content="error",w==="get")if(_==="parameterInfo"){let{parameterIds:i}=f;i.length||(i=Object.keys(this._parameterInfo));let M={},y=0;for(;y<i.length;){let v=i[y];M[v]=this._parameterInfo[v],y++}m.content=M}else if(_==="parameterValues"){let{normalized:i,parameterIds:M}=f;m.content=this._getParameterValues(i,M)}else _==="state"?m.content=this._getState():_==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(w==="set"){if(_==="parameterValues"){let{parameterValues:i}=f;this._setParameterValues(i,!0),delete m.content}else if(_==="state"){let{state:i}=f;this._setState(i),delete m.content}}else if(w==="add"){if(_==="event"){let{event:i}=f;this._eventQueue.push({id:h,event:i}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(_==="events"){let i=this._eventQueue.map(M=>M.id);this.clearEvents(),m.content=i}}else if(w==="connect"){if(_==="events"){let{wamInstanceId:i,output:M}=f;this._connectEvents(i,M),delete m.content}}else if(w==="disconnect"){if(_==="events"){let{wamInstanceId:i,output:M}=f;this._disconnectEvents(i,M),delete m.content}}else if(w==="initialize"){if(_==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(_==="eventSab"){let{mainToAudioEventSab:i,audioToMainEventSab:M}=f;this._audioToMainEventSab=M,this._mainToAudioEventSab=i;let y=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,y),this._eventReader=new o(n,this._mainToAudioEventSab,y),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else p.data.destroy&&this.destroy()}_onTransport(p){console.error("_onTransport not implemented!")}_onMidi(p){console.error("_onMidi not implemented!")}_onSysex(p){console.error("_onMidi not implemented!")}_onMpe(p){console.error("_onMpe not implemented!")}_onOsc(p){console.error("_onOsc not implemented!")}_setState(p){p.parameterValues&&this._setParameterValues(p.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(p,h){let x={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let f=0;for(;f<h.length;){let m=h[f],E=this._parameterState[m];x[m]={id:m,value:p?E.normalizedValue:E.value,normalized:p},f++}return x}_setParameterValues(p,h){let x=Object.keys(p),f=0;for(;f<x.length;)this._setParameterValue(p[x[f]],h),f++}_setParameterValue(p,h){let{id:x,value:f,normalized:m}=p,E=this._parameterState[x];if(!E)return;m?E.normalizedValue=f:E.value=f;let w=this._parameterInterpolators[x];h?w.setEndValue(E.value):w.setStartValue(E.value)}_interpolateParameterValues(p,h){let x=Object.keys(this._parameterInterpolators),f=0;for(;f<x.length;)this._parameterInterpolators[x[f]].process(p,h),f++}_connectEvents(p,h){s.connectEvents(this.groupId,this.instanceId,p,h)}_disconnectEvents(p,h){if(typeof p>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,p,h)}_getProcessingSlices(){let p="add/event",{currentTime:h,sampleRate:x}=r,f={};this._eventQueueRequiresSort&&(this._eventQueue.sort((i,M)=>i.event.time-M.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:i,event:M}=this._eventQueue[m],y=M.time-h,v=y>0?Math.round(y*x):0;if(v<this._samplesPerQuantum)f[v]?f[v].push(M):f[v]=[M],i?this.port.postMessage({id:i,response:p}):this._eventSabReady?this._eventWriter.write(M):this.port.postMessage({event:M}),this._eventQueue.shift(),m=-1;else break;m++}let E=[],w=Object.keys(f);w[0]!=="0"&&(w.unshift("0"),f[0]=[]);let _=w.length-1;for(m=0;m<w.length;){let i=w[m],M=parseInt(i),y=m<_?parseInt(w[m+1]):this._samplesPerQuantum;E.push({range:[M,y],events:f[i]}),m++}return E}_processEvent(p){switch(p.type){case"wam-automation":this._setParameterValue(p.data,!0);break;case"wam-transport":this._onTransport(p.data);break;case"wam-midi":this._onMidi(p.data);break;case"wam-sysex":this._onSysex(p.data);break;case"wam-mpe":this._onMpe(p.data);break;case"wam-osc":this._onOsc(p.data);break;default:break}}_process(p,h,x,f,m){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},At=Pt,Ee=Ue(),Me=qe(),je=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await le(a,Ue,r),await le(a,qe,r),await le(a,wt,r),await le(a,yt,r),await le(a,Et,r),await le(a,St,r),await le(a,At,r)}constructor(e,r){let{audioContext:a,groupId:s,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:s,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let s=e[r],t="add/event",n=this._generateMessageId(),o=!1;new Promise((l,c)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{o||c()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(l=>{o=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(l=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:s,eventSab:t}=r;if(a){let{id:n,content:o}=r,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=Me.getStorageForEventCapacity(Ee,n),this._audioToMainEventSab=Me.getStorageForEventCapacity(Ee,n),this._eventWriter=new Me(Ee,this._mainToAudioEventSab,o),this._eventReader=new Me(Ee,this._audioToMainEventSab,o);let l="initialize/eventSab",c=this._generateMessageId();new Promise((d,g)=>{this._pendingResponses[c]=d,this.port.postMessage({id:c,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(p=>{this._onEvent(p)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var H=e=>Math.max(0,Math.min(1,e)),pe=(e,r,a)=>e<r?r:e>a?a:e;function fe(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function de(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>a===0?l:Math.pow(l,Math.pow(1.5,-a));if(s===0&&t===1)return H(n(r));let o=(r-s)/(t-s||1);return H(n(Number.isFinite(o)?o:0))}function Se(e,r){let a=H(r),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=g=>s===0?g:Math.pow(g,Math.pow(1.5,s)),l=t===0&&n===1?o(a):o(a)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=l;return c>0&&(d=t+Math.round((l-t)/c)*c),pe(d,t,n)}function Ke(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-c)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let l=r.toFixed(o);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function Ct(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function De(e){let r=document.createElement("span");return r.textContent=e,r}var Ie=`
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
`,Ye={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ye="#FF8800",at="#FFB259",Ce="#4ADE80";function be(e,r,a,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function nt(e,r,a,s,t){let n=be(e,r,a,s),o=be(e,r,a,t),l=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${l} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function Ft(e,r,a,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=Ye[e]||Ye.obsidian,l=-135+H(t)*270,c=be(50,50,39.6,l),d=be(50,50,45.2,l),g=[];for(let p=0;p<=12;p++){let h=-135+270*p/12,x=p%2===0,f=be(50,50,x?45.5:46.2,h),m=be(50,50,x?49:48.2,h);g.push(`<line x1="${f.x.toFixed(2)}" y1="${f.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${x?.7:.36})" stroke-width="${x?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${ye}"/>
        <stop offset="62%" stop-color="${at}"/>
        <stop offset="100%" stop-color="${Ce}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${nt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${Ce}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Ce}"/>
    </g>
  `,n}var Vt="riffbox-studio",It=3,Ve="kv",Pe=null;function it(){return Pe||(Pe=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=s=>{r||(r=!0,e(s))};try{let s=indexedDB.open(Vt,It);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>a(s.result),s.onerror=()=>a(null),s.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),Pe)}function Oe(e){return`pluginUserPresets:${e}`}function st(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,s]of Object.entries(e)){let t=Number(s);a&&Number.isFinite(t)&&(r[a]=t)}return r}function ot(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${s}`,c=l,d=1;for(;a.has(c);)d+=1,c=`${l}-${d}`;a.add(c);let g=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:c,name:o,createdAt:g,values:st(n.values)})}return r}function lt(e){return`riffbox:${Oe(e)}`}function Le(e){try{let r=window.localStorage.getItem(lt(e));return r?ot(JSON.parse(r)):[]}catch{return[]}}function Ae(e,r){try{return window.localStorage.setItem(lt(e),JSON.stringify(r)),!0}catch{return!1}}async function Bt(e){let r=await it();return r?new Promise(a=>{try{let s=r.transaction(Ve,"readonly").objectStore(Ve).get(Oe(e));s.onsuccess=()=>a(ot(s.result)),s.onerror=()=>a(Le(e))}catch{a(Le(e))}}):Le(e)}async function Nt(e,r){let a=await it();return a?new Promise(s=>{try{let t=a.transaction(Ve,"readwrite");t.objectStore(Ve).put(JSON.parse(JSON.stringify(r)),Oe(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(Ae(e,r)),t.onabort=()=>s(Ae(e,r))}catch{s(Ae(e,r))}}):Ae(e,r)}var Je=new WeakMap,ke=null,Qe=0;function Lt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=ke;return r&&!r.node?(r.node=e,Je.set(e,r),ke=null,r):Je.get(e)??null}function Rt(e,r){if(!e)return;let a=Lt(e);a&&a.addControl(r)}function Tt(e){let r=[],a=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:st(s.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function Dt(e,r,a){let s=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Tt(a.presets),n=[],o=[],l="__custom",c=!1,d=!1,g="",p=document.createElement("div");p.className="pp-wgk-presetbar",p.setAttribute("role","group"),p.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let x=document.createElement("button");x.type="button",x.className="pp-wgk-preset-arrow pp-wgk-preset-next",x.textContent="\u25B6",x.title="Next preset",x.setAttribute("aria-label","Next preset");let f=document.createElement("span");f.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",f.appendChild(m);let E=document.createElement("button");E.type="button",E.className="pp-wgk-preset-save",E.textContent="+ Save",E.title="Save the current knob positions as a custom preset",E.setAttribute("aria-label","Save current settings as a custom preset"),p.append(h,f,x,E);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let _=document.createElement("input");_.type="text",_.className="pp-wgk-preset-input",_.maxLength=32,_.placeholder="Preset name",_.setAttribute("aria-label","New preset name"),_.autocomplete="off",_.spellcheck=!1;let i=document.createElement("button");i.type="submit",i.className="pp-wgk-preset-confirm",i.textContent="Save";let M=document.createElement("button");M.type="button",M.className="pp-wgk-preset-cancel",M.textContent="Cancel",w.append(_,i,M),r.append(p,w);let y=()=>[...t.map((k,b)=>({key:`f:${b}`,kind:"factory",name:k.name,values:k.values})),...n.map(k=>({key:`u:${k.id}`,kind:"user",name:k.name,values:k.values}))],v=()=>{let k=new Set,b=[];for(let P of o)k.has(P.paramId)||(k.add(P.paramId),b.push(P));return b},F=()=>{let k={};for(let b of v()){let P=b.getValue();Number.isFinite(P)&&(k[b.paramId]=P)}return k},V=(k,b)=>Object.prototype.hasOwnProperty.call(k,b.paramId)&&Number.isFinite(k[b.paramId])?k[b.paramId]:b.defaultValue,R=k=>{let b=v();if(b.length===0)return!1;for(let P of b){let I=P.getValue(),B=V(k.values,P);if(!Number.isFinite(I)||Math.abs(I-B)>Math.max(1e-4,Math.abs(B)*5e-4))return!1}return!0},A=()=>{let k=JSON.stringify([t.map(b=>b.name),n.map(b=>[b.id,b.name])]);if(k!==g){g=k,m.innerHTML="";let b=document.createElement("option");b.value="__custom",b.textContent="Custom",b.disabled=!0,m.appendChild(b);let P=document.createElement("optgroup");P.label="Factory Presets",t.forEach((B,L)=>{let $=document.createElement("option");$.value=`f:${L}`,$.textContent=B.name,P.appendChild($)}),m.appendChild(P);let I=document.createElement("optgroup");if(I.label="User Saved Presets",n.length===0){let B=document.createElement("option");B.value="__none",B.textContent="No saved presets yet",B.disabled=!0,I.appendChild(B)}else n.forEach(B=>{let L=document.createElement("option");L.value=`u:${B.id}`,L.textContent=B.name,I.appendChild(L)});m.appendChild(I)}m.value=l,m.value!==l&&(m.value="__custom")},z=()=>{if(d||c)return;let b=y().find(P=>R(P));l=b?b.key:"__custom",A()},u=(k,b,P)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:k,presetKind:b,values:{...P}}}))}catch{}},S=k=>{d=!0;try{let b=new Map;for(let P of v())b.set(P.paramId,V(k.values,P));for(let P of o){let I=b.get(P.paramId);if(I!==void 0)try{P.apply(I)}catch{}}}finally{d=!1}l=k.key,A(),u(k.name,k.kind,F())},N=k=>{let b=y();if(b.length===0)return;let P=b.findIndex(L=>L.key===l),I=P<0?k>0?0:b.length-1:(P+k+b.length)%b.length;S(b[I]);let B=m.value;m.value=B};h.addEventListener("click",()=>N(-1)),x.addEventListener("click",()=>N(1)),m.addEventListener("change",()=>{let k=y().find(b=>b.key===m.value);k?S(k):A()});let G="",K=()=>{let k=y().find(P=>P.key===l),b=`My Preset ${n.length+1}`;k&&k.name.toLowerCase()!=="init"&&(b=`${k.name} Custom`),n.some(P=>P.name.toLowerCase()===b.toLowerCase())&&(b=`My Preset ${n.length+1}`),G=b,_.value=b,w.hidden=!1,window.setTimeout(()=>{try{_.focus({preventScroll:!0}),_.select()}catch{}},0)},ae=()=>{w.hidden=!0},ue=(k,b)=>{E.textContent=k,E.dataset.state=b?"saved":"error",window.setTimeout(()=>{c||(E.textContent="+ Save",delete E.dataset.state)},1300)},ie=async()=>{let k=_.value.trim().slice(0,32)||G||`My Preset ${n.length+1}`,b=F(),P=n.find(L=>L.name.toLowerCase()===k.toLowerCase()),I="";if(P)P.values=b,P.createdAt=Date.now(),I=`u:${P.id}`;else{Qe+=1;let L=`p${Date.now().toString(36)}${Qe.toString(36)}`;n.push({id:L,name:k,values:b,createdAt:Date.now()}),I=`u:${L}`}let B=await Nt(s,n);c||(ae(),l=I,A(),ue(B?"Saved":"Save failed",B),u(k,"user",b))};E.addEventListener("click",()=>{if(!w.hidden){ae();return}K()}),M.addEventListener("click",()=>{ae();try{E.focus({preventScroll:!0})}catch{}}),_.addEventListener("keydown",k=>{k.key==="Escape"&&(k.preventDefault(),ae())}),w.addEventListener("submit",k=>{k.preventDefault(),ie()});let O=()=>{window.setTimeout(z,0)};e.addEventListener("pointerup",O),e.addEventListener("keyup",O),e.addEventListener("wheel",()=>window.setTimeout(z,30),{passive:!0});let U={node:null,element:p,addControl:k=>{o.push(k)}};return ke=U,A(),(async()=>{let k=await Bt(s);if(c)return;n=k;let b=y();l.startsWith("u:")&&!b.some(P=>P.key===l)&&(l="__custom"),A(),z()})(),{element:p,destroy:()=>{c=!0,ke===U&&(ke=null),e.removeEventListener("pointerup",O),e.removeEventListener("keyup",O)}}}function pt(e){fe("pp-wgk-base",Ie);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let p=document.createElement("span");p.className=`pp-wgk-screw pp-wgk-screw--${g}`,r.appendChild(p)}let a=document.createElement("div");a.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),s.appendChild(t),a.appendChild(s),e.subtitle){let g=De(e.subtitle);g.className="pp-wgk-subtitle",a.appendChild(g)}let l=Dt(r,a,e);r.appendChild(a);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,r.appendChild(c));let d=document.createElement("div");return d.className="pp-wgk-body",r.appendChild(d),{root:r,body:d,header:a,titleEl:t,taglineEl:c,presetBar:l.element}}function ct(e=2,r={}){fe("pp-wgk-base",Ie);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function dt(e){fe("pp-wgk-base",Ie);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var Re=0;function Wt(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function zt(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function ut(e,r,a,s={}){fe("pp-wgk-base",Ie),Re+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Re}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||ye,o=s.size||70,l=s.cap||"obsidian",c=s.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":at),d=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${o}px`),g.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let u=De(d.toUpperCase());u.className="pp-wgk-knob-label",u.title=d,g.appendChild(u)}let p=document.createElement("div");p.className="pp-wgk-knob-stage",p.tabIndex=0,p.setAttribute("role","slider"),p.setAttribute("aria-label",d);let h=de(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),x=Ft(l,n,c,Re,h);p.appendChild(x),g.appendChild(p);let f=null;s.showValue!==!1&&(f=De(""),f.className="pp-wgk-knob-value",g.appendChild(f));let m=x.querySelector(".pp-wgk-knob-arc"),E=x.querySelector(".pp-wgk-knob-arc-glow"),w=x.querySelector(".pp-wgk-knob-pointer"),_=document.createElement("span");_.className="pp-wgk-knob-aura",_.setAttribute("aria-hidden","true"),p.insertBefore(_,x),e&&jt(e,g,p,E,m,n);let i=Number(t.minValue),M=Number(t.maxValue),y=Number(t.defaultValue),v=Se(t,de(t,Number.isFinite(a)?a:y)),F=()=>{let u=de(t,v),S=-135+u*270;if(m&&E)if(u>.004){let N=nt(50,50,41.5,-135,S);m.setAttribute("d",N),E.setAttribute("d",N),m.style.opacity="1",E.style.opacity="0.7"}else m.setAttribute("d",""),E.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${S.toFixed(2)} 50 50)`),f&&(f.textContent=Ke(t,v)),p.setAttribute("aria-valuemin",String(i)),p.setAttribute("aria-valuemax",String(M)),p.setAttribute("aria-valuenow",String(v)),p.setAttribute("aria-valuetext",Ke(t,v))},V=(u,S=!1)=>{if(!Number.isFinite(u))return;let N=Se(t,de(t,u));if(!S&&Math.abs(N-v)<1e-12){F();return}v=N,F(),S&&(s.onInput?s.onInput(v):Ct(e,t.id,v),zt(g,t.id,v))},R=(u,S=!1)=>V(Se(t,H(u)),S),A=null;p.addEventListener("pointerdown",u=>{if(!(u.button!==void 0&&u.button!==0)){A={pointerId:u.pointerId,startY:u.clientY,startNorm:de(t,v)};try{p.setPointerCapture(u.pointerId)}catch{}p.style.cursor="grabbing",p.focus({preventScroll:!0}),u.preventDefault()}}),p.addEventListener("pointermove",u=>{if(!A||A.pointerId!==u.pointerId)return;let S=u.shiftKey?480:150;R(A.startNorm+(A.startY-u.clientY)/S,!0)});let z=u=>{!A||u&&A.pointerId!==u.pointerId||(A=null,p.style.cursor="ns-resize")};return p.addEventListener("pointerup",z),p.addEventListener("pointercancel",z),p.addEventListener("lostpointercapture",z),p.addEventListener("wheel",u=>{u.preventDefault();let S=de(t,v),N=(u.deltaY<0?1:-1)*(u.shiftKey?.008:.025);R(S+N,!0)},{passive:!1}),p.addEventListener("dblclick",()=>V(y,!0)),p.addEventListener("keydown",u=>{let S=de(t,v);if(u.key==="ArrowUp"||u.key==="ArrowRight")S+=u.shiftKey?.1:.02;else if(u.key==="ArrowDown"||u.key==="ArrowLeft")S-=u.shiftKey?.1:.02;else if(u.key==="PageUp")S+=.1;else if(u.key==="PageDown")S-=.1;else if(u.key==="Home")S=0;else if(u.key==="End")S=1;else return;u.preventDefault(),R(S,!0)}),e&&Rt(e,{paramId:t.id,getValue:()=>v,apply:u=>V(u,!0),defaultValue:y}),Wt(g,t.id,u=>V(u,!1)),F(),{el:g,info:t,getValue:()=>v,setValue:V,setFromCode:u=>{Number.isFinite(u)&&(v=Se(t,de(t,u)),F())}}}var me=32,Z=64,Xe=new WeakMap;function Ot(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Ze(e,r=0,a=1){let s=Number(e);return Number.isFinite(s)?pe(s,r,a):r}function et(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(me),wave:new Float32Array(Z),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function $t(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let s=r.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(a=s)}}catch{}if(!a)try{let s=r&&r.context;if(s&&typeof s.createAnalyser=="function"&&typeof r.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function Ht(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,s=null;try{a&&typeof a.getMeterState=="function"&&(s=a.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of o){let d=Number(s[c]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of l){let d=Number(s[c]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=Ze(t),e.meterPeak=Ze(n)}function Gt(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let s=e.lastSample>0?pe((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,$t(e),Ht(e,r);let t=0,n=0,o=0,l=0,c=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,_=0,i=0;for(let y=0;y<w.length;y++){let v=w[y];_+=v*v;let F=v<0?-v:v;F>i&&(i=F)}t=Math.sqrt(_/Math.max(1,w.length)),n=i;let M=Math.max(1,Math.floor(w.length/Z));for(let y=0;y<Z;y++)a.wave[y]=pe(w[Math.min(w.length-1,y*M)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,_=0,i=0;for(let y=0;y<w.length;y++){let v=(w[y]-128)/128;_+=v*v;let F=v<0?-v:v;F>i&&(i=F)}t=Math.sqrt(_/Math.max(1,w.length)),n=i;let M=Math.max(1,Math.floor(w.length/Z));for(let y=0;y<Z;y++)a.wave[y]=pe(((w[Math.min(w.length-1,y*M)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let w=e.freq.length,_=Math.max(2,Math.floor(w*.06)),i=Math.max(_+1,Math.floor(w*.28)),M=Math.max(i+1,Math.floor(w*.82)),y=(v,F)=>{let V=0,R=Math.min(w,F);for(let A=v;A<R;A++)V+=e.freq[A];return R>v?V/(R-v)/255:0};o=y(1,_),l=y(_,i),c=y(i,M);for(let v=0;v<me;v++){let F=v/me,V=(v+1)/me,R=Math.max(1,Math.floor(1+Math.pow(F,1.8)*(w-2))),A=Math.max(R+1,Math.floor(1+Math.pow(V,1.8)*(w-2))),z=0;for(let u=R;u<Math.min(w,A);u++)z=Math.max(z,e.freq[u]);a.spectrum[v]=Math.pow(z/255,.82)}}}catch{}let g=H(Math.max(t*2.8,e.meterLevel));n=H(Math.max(n*1.35,e.meterPeak,g*.82));let p=g>.014||n>.03;if(!d)for(let w=0;w<me;w++){let _=p?n*Math.pow(1-w/me,.8)*(.55+.45*Math.sin(r*.004+w*.7)):0;a.spectrum[w]+=(Math.max(0,_)-a.spectrum[w])*.25}let h=pe(s*28,.05,.7),x=pe(s*6.5,.02,.25);a.level+=(g-a.level)*(g>a.level?h:x),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-s*5.2)),a.bass+=(H(o*1.25)-a.bass)*(o>a.bass?.45:.16),a.mid+=(H(l*1.2)-a.mid)*(l>a.mid?.45:.16),a.high+=(H(c*1.35)-a.high)*(c>a.high?.45:.16),a.active=p,a.time=r/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let f=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let m=H(Math.max(f*2.2,(n-e.slowLevel*.55)*1.15));a.transient=m,m>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-s*4.8);let E=p?a.level*.55+a.peak*.65:0;return e.springVel+=(E-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=H(Math.max(e.kick,e.spring*.55)),a}function Ut(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=et(e);return a.triedAnalyser=!0,a}let r=Xe.get(e);return r||(r=et(e),Xe.set(e,r)),r}function tt(e){let r=Ut(e);return Gt(r,Ot())}var xe=[],qt=new WeakMap,rt=new WeakMap,We=new WeakMap,ve=0,Fe=0;function jt(e,r,a,s,t,n){xe.push({node:e,el:r,stage:a,glowEl:s,arcEl:t,accent:n,deadFrames:0}),Xt()}function Kt(e){let r=(e||ye).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function Te(e,r){let[a,s,t]=Kt(e);return`rgba(${a},${s},${t},${H(r).toFixed(3)})`}function Yt(e,r){if(!e||rt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",a.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(Z),new Float32Array(Z),new Float32Array(Z)],deadFrames:0};r.overlayList.push(n),rt.set(e,n)}function Jt(e,r,a,s){let t=We.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},We.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Yt(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function Qt(e,r,a){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let o=t.width,l=t.height;n.clearRect(0,0,o,l);let c=a/1e3,d=r.level,g=r.peak,p=Math.min(1.4,r.spring),h=H(d*.62+p*.48+g*.18),x=ye;e.trails.pop();let f=new Float32Array(Z);for(let y=0;y<Z;y++){let v=r.wave[y]||0,F=Math.sin(c*2.2+y*.36)*.14+Math.sin(c*3.7+y*.91)*.05;f[y]=v*(.35+g*.9+p*.35)+F*(r.active?.25:.55)}e.trails.unshift(f),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let m=l*.58,E=l*(.04+Math.min(.14,h*.1+g*.055));for(let y=e.trails.length-1;y>=0;y--){let v=e.trails[y],F=(.1+h*.32)*(1-y*.3);n.beginPath();for(let V=0;V<Z;V++){let R=V/(Z-1)*o,A=m+v[V]*E;V===0?n.moveTo(R,A):n.lineTo(R,A)}n.strokeStyle=Te(x,F),n.lineWidth=Math.max(.7,(.8+h*1.35)*(1-y*.2)*(o/480)),n.lineJoin="round",n.shadowColor=x,n.shadowBlur=4+g*8+p*5,n.stroke()}let w=me,_=Math.max(1,o*.0035),i=Math.max(1.2,(o-_*(w-1))/w-_),M=l*(.06+Math.min(.2,h*.15+p*.06));for(let y=0;y<w;y++){let v=r.spectrum[y]||0;!r.active&&v<.01&&(v=.05+.05*Math.max(0,Math.sin(c*2.4+y*.55)));let F=Math.pow(H(v),.85)*(.35+h*.75),V=Math.max(1,F*M),R=y*(i+_),A=n.createLinearGradient(0,l,0,l-V);A.addColorStop(0,Te(ye,.08+h*.18)),A.addColorStop(.65,Te(Ce,.2+h*.3)),A.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),n.fillStyle=A,n.shadowColor=x,n.shadowBlur=2+g*5,n.fillRect(R,l-V,i,V)}n.restore()}function ze(e){ve=0;let r=!1;for(let a=xe.length-1;a>=0;a--){let s=xe[a];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&xe.splice(a,1);continue}s.deadFrames=0,r=!0;let t=s.el.closest(".pp-wgk");t&&Jt(t,s.node,s.accent,e);let n=tt(s.node),o=H(n.level*.52+n.peak*.42+n.kick*.55),l=pe(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),s.stage.style.setProperty("--wgk-spring",l.toFixed(3)),s.stage.classList.toggle("is-hot",o>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=pe(.28+n.level*.32+l*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${s.accent})`:"")}xe.forEach(a=>{if(!a.el.isConnected)return;let s=a.el.closest(".pp-wgk");if(!s)return;let t=We.get(s);if(!t)return;let n=tt(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(r=!0,Qt(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let l=qt.get(o);if(!l)continue;let c=Number(o.dataset.ppSet||"0");e-c>160&&l.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",H(n.level*.5+n.kick*.7).toFixed(3))}}),r?(Fe=0,ve=requestAnimationFrame(ze)):(Fe+=1,Fe<40&&(ve=requestAnimationFrame(ze)))}function Xt(){typeof requestAnimationFrame=="function"&&(ve||(Fe=0,ve=requestAnimationFrame(ze)))}var Zt="#2dd4bf",gt={identifier:"com.riffbox.wam.stereoscope-imager",name:"PocketProd StereoScope Imager",vendor:"PocketProd.",description:"Mid/Side stereo width controller with live Lissajous vectorscope, correlation meter and phase-safe Stereoize micro-diffuser.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","stereo","imaging","mid-side","vectorscope","width","correlation","mastering"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},er=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=a,n=Math.PI*2,o=(g,p,h)=>g<p?p:g>h?h:g,l=[.0053,.0079,.0113,.0161],c=160;class d extends s{constructor(p){super(p),this._blocks=0}_generateWamParameterInfo(){return{width:new t("width",{type:"float",label:"Width",defaultValue:1,minValue:0,maxValue:2,units:"%"}),stereoize:new t("stereoize",{type:"float",label:"Stereoize",defaultValue:.25,minValue:0,maxValue:1}),output:new t("output",{type:"float",label:"Output",defaultValue:0,minValue:-12,maxValue:12,units:"dB"})}}_initialize(){super._initialize();let p=r.sampleRate||48e3;this._apBuffers=[],this._apIdx=[];for(let h=0;h<l.length;h++){let x=Math.max(8,Math.round(l[h]*p));this._apBuffers.push(new Float32Array(x)),this._apIdx.push(0)}this._apG=.52,this._hpPrevIn=0,this._hpPrevOut=0,this._hpCoef=Math.exp(-n*c/p),this._widthSm=1,this._stereoSm=.25,this._outSm=1,this._corr=0,this._mL=0,this._mR=0,this._mMid=0,this._mSide=0,this._points=[],this._blocks=0,this._primed=!1}_process(p,h,x,f){let m=x[0],E=f[0];if(!E||E.length===0)return;let w=this._parameterInterpolators,_=q=>w[q].values[p],i=o(_("width"),0,2),M=o(_("stereoize"),0,1),y=o(_("output"),-12,12),v=Math.pow(10,y/20),F=!!(m&&m.length>0),V=F?m[0]:null,R=F&&m.length>1?m[1]:V,A=E[0],z=E.length>1?E[1]:null,u=this._apBuffers,S=this._apIdx,N=this._apG,G=u.length,K=this._hpCoef,ae=this._hpPrevIn,ue=this._hpPrevOut,ie=this._widthSm,O=this._stereoSm,U=this._outSm;this._primed||(ie=i,O=M,U=v,this._primed=!0);let se=.008,k=0,b=0,P=0,I=0,B=0,L=h-p,$=Math.max(1,Math.floor(L/16));for(let q=p;q<h;q++){let X=V?V[q]:0,j=R?R[q]:X,ne=Number.isFinite(X)?X:0,te=Number.isFinite(j)?j:0;ie+=(i-ie)*se,O+=(M-O)*se,U+=(v-U)*se;let re=(ne+te)*.5,Ne=(ne-te)*.5,oe=re;for(let J=0;J<G;J++){let ce=u[J],he=S[J],ht=ce[he],He=-N*oe+ht;ce[he]=oe+N*He,S[J]=he+1>=ce.length?0:he+1,oe=He}let C=oe-re,D=K*(ue+C-ae);ae=C,ue=D;let Q=Ne*ie+O*.44*D,W=(re+Q)*U,T=(re-Q)*U;Number.isFinite(W)||(W=0),Number.isFinite(T)||(T=0),A[q]=W,z&&(z[q]=T),k+=W*T,b+=W*W,P+=T*T,I+=re*re,B+=Q*Q,(q-p)%$===0&&this._points.length<64&&this._points.push(o(W,-2,2),o(T,-2,2))}this._widthSm=ie,this._stereoSm=O,this._outSm=U,this._hpPrevIn=ae,this._hpPrevOut=ue,this._blocks++;let ge=1/Math.max(1,L),_e=Math.sqrt(b*ge),we=Math.sqrt(P*ge),Y=Math.sqrt(I*ge),ee=Math.sqrt(B*ge);if(this._mL=this._mL*.6+_e*.4,this._mR=this._mR*.6+we*.4,this._mMid=this._mMid*.6+Y*.4,this._mSide=this._mSide*.6+ee*.4,b>1e-12&&P>1e-12){let q=o(k/Math.sqrt(b*P),-1,1);this._corr=this._corr*.7+q*.3}else this._corr*=.9;if(this._blocks>=2){this._blocks=0;let q=this._points;this._points=[];try{this.port.postMessage({__ppMeter:{points:q,corr:o(this._corr,-1,1),mid:this._mMid,side:this._mSide,l:this._mL,r:this._mR}})}catch{}}}}return a.PocketProdStereoScopeImagerProcessor||(a.PocketProdStereoScopeImagerProcessor=d,r.registerProcessor(e,d)),d},Be=class extends je{static async addModules(r,a){await super.addModules(r,a),await le(r.audioWorklet,er,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={points:[],corr:0,mid:0,side:0,l:0,r:0},this.port.addEventListener("message",a=>{let s=a.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},$e=class extends Ge{constructor(r,a){super(r,a),Object.assign(this._descriptor,gt)}async createAudioNode(){await Be.addModules(this.audioContext,this.moduleId);let r=new Be(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},s={};try{let[u,S]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=u||{},s=S||{}}catch(u){console.warn("StereoScope Imager GUI could not read parameters",u)}let t=new Map;for(let u of Object.values(a)){if(!u||typeof u!="object")continue;let S=typeof u.id=="string"&&u.id?u.id:"";S&&t.set(S,{...u,id:S})}let n=u=>{let S=s[u]?.value;return Number.isFinite(S)?S:t.get(u)?.defaultValue??0},o=u=>Math.max(0,Math.min(1,Number.isFinite(u)?u:0)),l=u=>Math.max(-1,Math.min(1,Number.isFinite(u)?u:0)),c=pt({title:"StereoScope",subtitle:"IMAGER \xB7 VECTORSCOPE",tagline:"Live phosphor-cyan stereo vectorscope with phase-safe width, correlation and Stereoize diffuser.",accent:Zt,variant:"black",screws:!0,presetId:gt.identifier,presets:[{name:"Natural Stereo",values:{width:1,stereoize:.2,output:0}},{name:"Wide Master",values:{width:1.4,stereoize:.35,output:-.5}},{name:"Mono Check",values:{width:0,stereoize:0,output:0}},{name:"Ultra Wide",values:{width:1.75,stereoize:.55,output:-1}},{name:"Club Safe",values:{width:1.2,stereoize:.15,output:.5}},{name:"Vocal Width",values:{width:1.3,stereoize:.3,output:0}},{name:"Bass Mono",values:{width:.85,stereoize:.05,output:0}},{name:"Podcast Focus",values:{width:.55,stereoize:0,output:0}},{name:"Airy Synth Width",values:{width:1.6,stereoize:.45,output:-.4}}]}),d=c.root,g=c.body;d.style.background="radial-gradient(120% 90% at 22% 0%, rgba(45,212,191,0.2), transparent 56%), radial-gradient(90% 70% at 86% 0%, rgba(14,116,144,0.22), transparent 58%), linear-gradient(160deg, #06171a 0%, #020809 52%, #041214 100%)",d.style.borderColor="rgba(45,212,191,0.3)",fe("pp-ss-style",`.pp-ss-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(45,212,191,0.32);background:#020a0b;box-shadow:inset 0 0 24px rgba(45,212,191,0.14), inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.48);}
.pp-ss-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:5px 9px;border-radius:9px;border:1px solid rgba(45,212,191,0.24);background:rgba(1,10,11,0.54);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#99f6e4;letter-spacing:0.07em;}
.pp-ss-strip span:last-child{color:#5eead4;}`);let p=document.createElement("div");p.className="pp-ss-strip",p.innerHTML="<span>PHOSPHOR LISSAJOUS \xB7 X/Y</span><span>MID / SIDE IMAGER</span>",g.appendChild(p);let h=document.createElement("canvas");h.width=480,h.height=252,h.className="pp-ss-canvas",h.setAttribute("aria-label","StereoScope live phosphor-cyan Lissajous vectorscope"),g.appendChild(h),g.appendChild(dt("Stereo Imaging")),t.get("width")&&(t.get("width").format=u=>`${Math.round(u*100)}%`),t.get("stereoize")&&(t.get("stereoize").format=u=>`${Math.round(u*100)}%`),t.get("output")&&(t.get("output").format=u=>`${u>=0?"+":""}${u.toFixed(1)} dB`);let x=ct(3,{gap:"6px 8px",narrowCols:3}),f=new Map,m=[],E=(u,S,N)=>{let G=t.get(u);if(!G)return;let K=ut(r,G,n(u),{accent:N,size:62,cap:"obsidian",label:S});f.set(u,K),m.push({id:u,knob:K}),x.appendChild(K.el)};E("width","Width","#2dd4bf"),E("stereoize","Stereoize","#5eead4"),E("output","Output","#99f6e4"),g.appendChild(x);let w=(u,S)=>{let N=f.get(u);return N&&Number.isFinite(N.getValue())?N.getValue():n(u)||S},_=u=>{let S=u&&u.detail&&u.detail.data;if(!S||!S.id)return;let N=t.get(S.id);if(!N)return;let G=Number(S.value);if(Number.isFinite(G)){S.normalized&&(G=N.minValue+G*(N.maxValue-N.minValue));for(let K of m)K.id===S.id&&K.knob.setFromCode(G)}};r.addEventListener("wam-automation",_);let i=h.getContext("2d"),M=0,y=!0,v=0,F=.6,V=.15,R=.12,A=[],z=()=>{if(!y)return;v+=.016;let u=typeof r.getMeterState=="function"?r.getMeterState():{points:[],corr:0,mid:0,side:0,l:0,r:0},S=Array.isArray(u.points)?u.points:[],N=Math.max(0,Math.min(2,w("width",1))),G=o(w("stereoize",.25)),K=0;if(S.length>=2)if(Array.isArray(S[0]))for(let C of S)C&&Number.isFinite(C[0])&&Number.isFinite(C[1])&&(A.push([C[0],C[1]]),K+=1);else for(let C=0;C+1<S.length;C+=2)Number.isFinite(S[C])&&Number.isFinite(S[C+1])&&(A.push([S[C],S[C+1]]),K+=1);if(K===0){let D=1+N*.45+G*.6,Q=.34+N*.2;for(let W=0;W<42;W++){let T=W/42*Math.PI*2+v*1.4;A.push([Math.sin(T)*Q+Math.sin(T*2.3+v*.7)*.06*G,Math.sin(T*D+.7+v*.25)*Q])}}for(;A.length>300;)A.shift();let ae=l(Number.isFinite(u.corr)&&K>0?u.corr:.55+Math.sin(v*.5)*.18);F+=(ae-F)*.14;let ue=o(Number.isFinite(u.mid)&&u.mid>0?u.mid:.24+Math.sin(v*1.6)*.08),ie=o(Number.isFinite(u.side)&&u.side>0?u.side:.16+Math.cos(v*1.3)*.07);V+=(ue-V)*.13,R+=(ie-R)*.13;let O=h.width,U=h.height;if(!i){M=requestAnimationFrame(z);return}i.clearRect(0,0,O,U);let se=i.createRadialGradient(O*.34,U*.48,10,O*.34,U*.48,O*.7);se.addColorStop(0,"#051d1e"),se.addColorStop(.55,"#020b0c"),se.addColorStop(1,"#010607"),i.fillStyle=se,i.fillRect(0,0,O,U);let k=14,b=14,P=318,I=U-28,B=k+P/2,L=b+I/2,$=Math.min(P,I)*.44;i.fillStyle="rgba(2, 14, 15, 0.72)",i.roundRect?(i.beginPath(),i.roundRect(k,b,P,I,10),i.fill()):i.fillRect(k,b,P,I),i.strokeStyle="rgba(45,212,191,0.36)",i.lineWidth=1,i.roundRect?(i.beginPath(),i.roundRect(k,b,P,I,10),i.stroke()):i.strokeRect(k,b,P,I),i.save(),i.beginPath(),i.rect(k+1,b+1,P-2,I-2),i.clip(),i.strokeStyle="rgba(45,212,191,0.15)",i.lineWidth=1;for(let C of[.38,.72,1])i.beginPath(),i.arc(B,L,$*C,0,Math.PI*2),i.stroke();i.beginPath(),i.moveTo(B-$*1.1,L),i.lineTo(B+$*1.1,L),i.moveTo(B,L-$*1.1),i.lineTo(B,L+$*1.1),i.stroke(),i.strokeStyle="rgba(45,212,191,0.09)",i.setLineDash([4,5]);for(let C of[45,-45,22.5,-22.5]){let D=C*Math.PI/180;i.beginPath(),i.moveTo(B-Math.cos(D)*$*1.12,L-Math.sin(D)*$*1.12),i.lineTo(B+Math.cos(D)*$*1.12,L+Math.sin(D)*$*1.12),i.stroke()}i.setLineDash([]);let ge=(C,D)=>B+(C-D)*.5*$*1.28,_e=(C,D)=>L-(C+D)*.5*$*1.28,we=(C,D,Q,W)=>{if(C.length<2)return;i.strokeStyle=D,i.globalAlpha=W,i.lineWidth=Q,i.lineJoin="round",i.lineCap="round",i.beginPath();let T=!1;for(let J of C){let ce=ge(J[0],J[1]),he=_e(J[0],J[1]);T?i.lineTo(ce,he):(i.moveTo(ce,he),T=!0)}i.stroke(),i.globalAlpha=1};if(A.length>=2){let C=A.length,D=A.slice(0,Math.max(0,C-150)),Q=A.slice(Math.max(0,C-150),Math.max(0,C-54)),W=A.slice(Math.max(0,C-54));we(D,"#2dd4bf",1,.08),we(Q,"#2dd4bf",1.6,.3),i.save(),i.shadowColor="rgba(45,212,191,0.9)",i.shadowBlur=9,we(W,"#5eead4",2.2,.96),i.restore();let T=A[C-1],J=ge(T[0],T[1]),ce=_e(T[0],T[1]);i.beginPath(),i.arc(J,ce,2.8,0,Math.PI*2),i.fillStyle="#ecfeff",i.shadowColor="rgba(94,234,212,0.9)",i.shadowBlur=8,i.fill(),i.shadowBlur=0}i.font='700 7px "JetBrains Mono", ui-monospace, monospace',i.fillStyle="rgba(153,246,228,0.6)",i.textAlign="left",i.textBaseline="top",i.fillText("L",k+10,b+8),i.textAlign="right",i.fillText("R",k+P-10,b+I-16),i.fillStyle="rgba(153,246,228,0.4)",i.textAlign="center",i.textBaseline="bottom",i.fillText("M+",B,b+20),i.textAlign="left",i.textBaseline="middle",i.fillText("S+",k+P-42,L-6),i.restore(),i.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',i.textAlign="left",i.textBaseline="top",i.fillStyle="#5eead4",i.fillText("PHOSPHOR VECTORSCOPE",k+10,b+24),i.textAlign="right",i.fillStyle="rgba(153,246,228,0.8)",i.fillText(`WIDTH ${Math.round(N*100)}%`,k+P-10,b+24);let Y=342,ee=O-Y-14;i.fillStyle="rgba(2, 14, 15, 0.58)",i.roundRect?(i.beginPath(),i.roundRect(Y,b,ee,I,9),i.fill()):i.fillRect(Y,b,ee,I),i.strokeStyle="rgba(45,212,191,0.24)",i.lineWidth=1,i.roundRect?(i.beginPath(),i.roundRect(Y,b,ee,I,9),i.stroke()):i.strokeRect(Y,b,ee,I),i.font='700 7.5px "JetBrains Mono", ui-monospace, monospace',i.textAlign="left",i.textBaseline="top",i.fillStyle="#99f6e4",i.fillText("CORRELATION",Y+10,b+10);let q=F<-.1?"#f87171":F<.45?"#fbbf24":"#34d399";i.textAlign="right",i.fillStyle=q,i.font='800 15px "JetBrains Mono", ui-monospace, monospace',i.fillText(`${F>=0?"+":""}${F.toFixed(2)}`,Y+ee-10,b+22);let X=Y+12,j=b+48,ne=14,te=88,re=i.createLinearGradient(0,j,0,j+te);re.addColorStop(0,"#34d399"),re.addColorStop(.5,"#fbbf24"),re.addColorStop(1,"#f87171"),i.fillStyle=re,i.globalAlpha=.38,i.fillRect(X,j,ne,te),i.globalAlpha=1,i.strokeStyle="rgba(153,246,228,0.26)",i.strokeRect(X+.5,j+.5,ne-1,te-1),i.strokeStyle="rgba(255,255,255,0.35)",i.beginPath(),i.moveTo(X,j+te/2),i.lineTo(X+ne,j+te/2),i.stroke();let Ne=j+(1-F)/2*te;i.save(),i.shadowColor=q,i.shadowBlur=8,i.fillStyle="#f8fafc",i.fillRect(X-3,Ne-1.5,ne+6,3),i.restore(),i.font='600 6.5px "JetBrains Mono", ui-monospace, monospace',i.fillStyle="rgba(153,246,228,0.65)",i.textAlign="left",i.textBaseline="middle",i.fillText("+1",X+ne+5,j+4),i.fillText("0",X+ne+5,j+te/2),i.fillText("-1",X+ne+5,j+te-4),i.textAlign="right",i.fillStyle="rgba(153,246,228,0.8)",i.font='700 7px "JetBrains Mono", ui-monospace, monospace',i.fillText(F<.1?"WIDE":F>.75?"MONO":"STEREO",Y+ee-10,j+12),i.fillStyle="rgba(153,246,228,0.5)",i.fillText("ST-IZE",Y+ee-10,j+28),i.fillStyle="#5eead4",i.font='700 9px "JetBrains Mono", ui-monospace, monospace',i.fillText(`${Math.round(G*100)}%`,Y+ee-10,j+40);let oe=(C,D,Q,W)=>{i.font='700 7px "JetBrains Mono", ui-monospace, monospace',i.textAlign="left",i.textBaseline="middle",i.fillStyle="rgba(153,246,228,0.8)",i.fillText(C,Y+10,W);let T=Y+40,J=ee-52;i.fillStyle="rgba(255,255,255,0.08)",i.fillRect(T,W-3,J,6),i.save(),i.shadowColor=Q,i.shadowBlur=6,i.fillStyle=Q,i.fillRect(T,W-3,J*o(D),6),i.restore()};oe("MID",V,"#5eead4",b+158),oe("SIDE",R,"#2dd4bf",b+176),oe("L",l(u.l!==void 0?Math.abs(u.l):V*.9),"#99f6e4",b+194),oe("R",l(u.r!==void 0?Math.abs(u.r):V*.9),"#99f6e4",b+212),i.fillStyle="rgba(0,0,0,0.16)";for(let C=0;C<U;C+=4)i.fillRect(0,C,O,1);M=requestAnimationFrame(z)};return M=requestAnimationFrame(z),d.disconnectGui=()=>{y=!1,cancelAnimationFrame(M),r.removeEventListener("wam-automation",_)},d}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{$e as default};
