var It=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},at=It,Nt=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,s),t.length),d=Math.min(this._storageCapacity()-s,l),c=l-d;return this._copy(t,0,this.storage,s,d),this._copy(t,d,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let l=!Number.isInteger(t),d=Math.min(this._availableRead(n,s),l?t.length:t);if(l){let c=Math.min(this._storageCapacity()-n,d),g=d-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,g)}return Atomics.store(this.read_ptr,0,(n+d)%this._storageCapacity()),d}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,l,d){for(let c=0;c<d;c++)s[l+c]=t[n+c]}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=a)}return a},nt=Nt,Bt=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,l=void 0){if(l===void 0?l=a.DefaultArrayCapacity:l=Math.max(l,a.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let d=n*l;return t.getStorageForCapacity(d,s)}constructor(t,n,s,l,d=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,d===void 0?d=a.DefaultArrayCapacity:d=Math.max(d,a.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=a)}return a},Lt=Bt;var Rt=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=a.DefaultExtraBytesPerEvent:s=Math.max(s,a.DefaultExtraBytesPerEvent);let l=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,s,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,g)=>{let o=0;switch(c){case"wam-automation":o=a.WamAutomationEventBytes;break;case"wam-transport":o=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":o=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":o=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=o,this._encodeEventType[c]=g,this._decodeEventType[g]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,l===void 0?l=a.DefaultExtraBytesPerEvent:l=Math.max(l,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(s)?s:-1),l+=8,l}_encode(t){let n=0,{type:s,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let d=this._eventSizeBytes[s];n=this._writeHeader(d,s,l);let{data:c}=t,g=this._encodeParameterId[c.id],{value:o,normalized:h}=c;this._eventBytesView.setUint16(n,g),n+=2,this._eventBytesView.setFloat64(n,o),n+=8,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-transport":{let d=this._eventSizeBytes[s];n=this._writeHeader(d,s,l);let{data:c}=t,{currentBar:g,currentBarStarted:o,tempo:h,timeSigNumerator:w,timeSigDenominator:b,playing:m}=c;this._eventBytesView.setUint32(n,g),n+=4,this._eventBytesView.setFloat64(n,o),n+=8,this._eventBytesView.setFloat64(n,h),n+=8,this._eventBytesView.setUint8(n,w),n+=1,this._eventBytesView.setUint8(n,b),n+=1,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let d=this._eventSizeBytes[s];n=this._writeHeader(d,s,l);let{data:c}=t,{bytes:g}=c,o=0;for(;o<3;)this._eventBytesView.setUint8(n,g[o]),n+=1,o++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let d=null;if(t.type==="wam-info"){let{data:w}=t;d=new TextEncoder().encode(w.instanceId)}else{let{data:w}=t;d=w.bytes}let c=d.length,g=this._eventSizeBytes[s];n=this._writeHeader(g+c,s,l),this._eventBytesView.setUint32(n,c),n+=4;let o=n+c;o>this._eventBytesAvailable&&console.error(`Event requires ${o} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(d),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let d=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let g=this._decodeParameterId[l];return{type:n,time:s,data:{id:g,value:d,normalized:c}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let d=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let o=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:l,currentBarStarted:d,tempo:c,timeSigNumerator:g,timeSigDenominator:o,playing:h}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],d=0;for(;d<3;)l[d]=this._eventBytesView.getUint8(t),t+=1,d++;return{type:n,time:s,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let d=new Uint8Array(l);if(d.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let g={instanceId:new TextDecoder().decode(d)};return{type:n,time:s,data:g}}else return{type:n,time:s,data:{bytes:d}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,l=0,d=0;for(;d<n;){let c=t[d],g=this._encode(c),o=g.byteLength,h=0;if(s>=o)o===0?l++:h=this._rb.push(g);else break;s-=h,d++}return d-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let l=this._eventSizeView.getUint32(0),d=new Uint8Array(this._eventBytes,0,l-4);s=this._rb.pop(d),n-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=a)}return a},it=Rt,Tt=(e,r,...a)=>{let i=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},se=Tt,zt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=a)}return a},Dt=zt,Wt=e=>{let r=globalThis,a=(d,c)=>c===0?d:d**1.5**-c,i=(d,c)=>c===0?d:d**1.5**c,t=(d,c,g,o=0)=>a(c===0&&g===1?d:(d-c)/(g-c)||0,o),n=(d,c,g,o=0)=>c===0&&g===1?i(d,o):i(d,o)*(g-c)+c,s=(d,c,g)=>d>=c&&d<=g;class l{constructor(c,g={}){let{type:o,label:h,defaultValue:w,minValue:b,maxValue:m,discreteStep:S,exponent:f,choices:x,units:y}=g;o===void 0&&(o="float"),h===void 0&&(h=""),w===void 0&&(w=0),x===void 0&&(x=[]),o==="boolean"||o==="choice"?(S=1,b=0,x.length?m=x.length-1:m=1):(b===void 0&&(b=0),m===void 0&&(m=1),S===void 0&&(S=0),f===void 0&&(f=0),y===void 0&&(y=""));let P=`Param config error | ${c}: `;if(b>=m)throw Error(P.concat("minValue must be less than maxValue"));if(!s(w,b,m))throw Error(P.concat("defaultValue out of range"));if(S%1||S<0)throw Error(P.concat("discreteStep must be a non-negative integer"));if(S>0&&(b%1||m%1||w%1))throw Error(P.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(o==="choice"&&!x.length)throw Error(P.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=h,this.type=o,this.defaultValue=w,this.minValue=b,this.maxValue=m,this.discreteStep=S,this.exponent=f,this.choices=x,this.units=y}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(r.AudioWorkletProcessor){let d=r.webAudioModules.getModuleScope(e);d.WamParameterInfo||(d.WamParameterInfo=l)}return l},$t=Wt,Ot=e=>{let r=globalThis,a=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,l,d=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(a),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:l,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(d),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:l}=this.info,d=t._tableReferences[s];if(d){let c=d.indexOf(l);c!==-1&&d.splice(c,1),d.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,s].join("_"),d=this._tableKey,{id:c}=this.info;if(l!==d){if(t._tables[l]){let g=t._tableReferences[l];g?g.push(c):t._tableReferences[l]=[c]}else{let g=Math.abs(s);g=Math.pow(3-g,g*(g+2));let o=g===1,h=this._N,w=new Float32Array(h+1);if(o)for(let b=0;b<=h;++b)w[b]=b/h;else for(let b=0;b<=h;++b)w[b]=(b/h)**g;t._tables[l]=w,t._tableReferences[l]=[c]}this._removeTableReference(d),this._skew=s,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(s,l=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,l){if(this.done)return;let d=l-s,c=0,g=this._N-this._n;if(this._discrete||!g)c=d;else{if(g<d&&(c=Math.min(d-g,a),l-=c),l>s)if(this._inverted)for(let o=s;o<l;++o){let h=1-this._table[this._N-++this._n];this.values[o]=this._startValue+h*this._deltaValue}else for(let o=s;o<l;++o){let h=this._table[++this._n];this.values[o]=this._startValue+h*this._deltaValue}c>0&&(s=l,l+=c)}c>0&&(this.values.fill(this._endValue,s,l),this._filled+=c),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Gt=Ot,Ut=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:i}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:l,WamParameterInterpolator:d}=t;class c extends a{constructor(o){super();let{groupId:h,moduleId:w,instanceId:b,useSab:m}=o.processorOptions;if(!w)throw Error("must provide moduleId argument in processorOptions!");if(!b)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=w,this.instanceId=b,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...o){let h=0;for(;h<o.length;)this._eventQueue.push({id:0,event:o[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...o){i.emitEvents(this,...o)}clearEvents(){this._eventQueue=[]}process(o,h,w){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let b=this._getProcessingSlices(),m=0;for(;m<b.length;){let{range:S,events:f}=b[m],[x,y]=S,P=0;for(;P<f.length;)this._processEvent(f[P]),P++;this._interpolateParameterValues(x,y),this._process(x,y,o,h,w),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(o=>{let h=this._parameterInfo[o];this._parameterState[o]=new l(this._parameterInfo[o]),this._parameterInterpolators[o]=new d(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(o){if(o.data.request){let{id:h,request:w,content:b}=o.data,m={id:h,response:w},S=w.split("/"),f=S[0],x=S[1];if(m.content="error",f==="get")if(x==="parameterInfo"){let{parameterIds:y}=b;y.length||(y=Object.keys(this._parameterInfo));let P={},k=0;for(;k<y.length;){let v=y[k];P[v]=this._parameterInfo[v],k++}m.content=P}else if(x==="parameterValues"){let{normalized:y,parameterIds:P}=b;m.content=this._getParameterValues(y,P)}else x==="state"?m.content=this._getState():x==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(f==="set"){if(x==="parameterValues"){let{parameterValues:y}=b;this._setParameterValues(y,!0),delete m.content}else if(x==="state"){let{state:y}=b;this._setState(y),delete m.content}}else if(f==="add"){if(x==="event"){let{event:y}=b;this._eventQueue.push({id:h,event:y}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(x==="events"){let y=this._eventQueue.map(P=>P.id);this.clearEvents(),m.content=y}}else if(f==="connect"){if(x==="events"){let{wamInstanceId:y,output:P}=b;this._connectEvents(y,P),delete m.content}}else if(f==="disconnect"){if(x==="events"){let{wamInstanceId:y,output:P}=b;this._disconnectEvents(y,P),delete m.content}}else if(f==="initialize"){if(x==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(x==="eventSab"){let{mainToAudioEventSab:y,audioToMainEventSab:P}=b;this._audioToMainEventSab=P,this._mainToAudioEventSab=y;let k=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,k),this._eventReader=new s(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else o.data.destroy&&this.destroy()}_onTransport(o){console.error("_onTransport not implemented!")}_onMidi(o){console.error("_onMidi not implemented!")}_onSysex(o){console.error("_onMidi not implemented!")}_onMpe(o){console.error("_onMpe not implemented!")}_onOsc(o){console.error("_onOsc not implemented!")}_setState(o){o.parameterValues&&this._setParameterValues(o.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(o,h){let w={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let b=0;for(;b<h.length;){let m=h[b],S=this._parameterState[m];w[m]={id:m,value:o?S.normalizedValue:S.value,normalized:o},b++}return w}_setParameterValues(o,h){let w=Object.keys(o),b=0;for(;b<w.length;)this._setParameterValue(o[w[b]],h),b++}_setParameterValue(o,h){let{id:w,value:b,normalized:m}=o,S=this._parameterState[w];if(!S)return;m?S.normalizedValue=b:S.value=b;let f=this._parameterInterpolators[w];h?f.setEndValue(S.value):f.setStartValue(S.value)}_interpolateParameterValues(o,h){let w=Object.keys(this._parameterInterpolators),b=0;for(;b<w.length;)this._parameterInterpolators[w[b]].process(o,h),b++}_connectEvents(o,h){i.connectEvents(this.groupId,this.instanceId,o,h)}_disconnectEvents(o,h){if(typeof o>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,o,h)}_getProcessingSlices(){let o="add/event",{currentTime:h,sampleRate:w}=r,b={};this._eventQueueRequiresSort&&(this._eventQueue.sort((y,P)=>y.event.time-P.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:y,event:P}=this._eventQueue[m],k=P.time-h,v=k>0?Math.round(k*w):0;if(v<this._samplesPerQuantum)b[v]?b[v].push(P):b[v]=[P],y?this.port.postMessage({id:y,response:o}):this._eventSabReady?this._eventWriter.write(P):this.port.postMessage({event:P}),this._eventQueue.shift(),m=-1;else break;m++}let S=[],f=Object.keys(b);f[0]!=="0"&&(f.unshift("0"),b[0]=[]);let x=f.length-1;for(m=0;m<f.length;){let y=f[m],P=parseInt(y),k=m<x?parseInt(f[m+1]):this._samplesPerQuantum;S.push({range:[P,k],events:b[y]}),m++}return S}_processEvent(o){switch(o.type){case"wam-automation":this._setParameterValue(o.data,!0);break;case"wam-transport":this._onTransport(o.data);break;case"wam-midi":this._onMidi(o.data);break;case"wam-sysex":this._onSysex(o.data);break;case"wam-mpe":this._onMpe(o.data);break;case"wam-osc":this._onOsc(o.data);break;default:break}}_process(o,h,w,b,m){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Ht=Ut,Fe=nt(),Ie=it(),st=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await se(a,nt,r),await se(a,it,r),await se(a,Lt,r),await se(a,Dt,r),await se(a,$t,r),await se(a,Gt,r),await se(a,Ht,r)}constructor(e,r){let{audioContext:a,groupId:i,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:i,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let i=e[r],t="add/event",n=this._generateMessageId(),s=!1;new Promise((l,d)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{s||d()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(l=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(l=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:i,eventSab:t}=r;if(a){let{id:n,content:s}=r,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=Ie.getStorageForEventCapacity(Fe,n),this._audioToMainEventSab=Ie.getStorageForEventCapacity(Fe,n),this._eventWriter=new Ie(Fe,this._mainToAudioEventSab,s),this._eventReader=new Ie(Fe,this._audioToMainEventSab,s);let l="initialize/eventSab",d=this._generateMessageId();new Promise((c,g)=>{this._pendingResponses[d]=c,this.port.postMessage({id:d,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(o=>{this._onEvent(o)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var $=e=>Math.max(0,Math.min(1,e)),oe=(e,r,a)=>e<r?r:e>a?a:e;function ve(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function ue(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>a===0?l:Math.pow(l,Math.pow(1.5,-a));if(i===0&&t===1)return $(n(r));let s=(r-i)/(t-i||1);return $(n(Number.isFinite(s)?s:0))}function Ne(e,r){let a=$(r),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=g=>i===0?g:Math.pow(g,Math.pow(1.5,i)),l=t===0&&n===1?s(a):s(a)*(n-t)+t,d=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=l;return d>0&&(c=t+Math.round((l-t)/d)*d),oe(c,t,n)}function ot(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let d=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-d)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let l=r.toFixed(s);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function jt(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function Qe(e){let r=document.createElement("span");return r.textContent=e,r}var We=`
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
`,lt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Pe="#FF8800",mt="#FFB259",Re="#4ADE80";function ke(e,r,a,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function bt(e,r,a,i,t){let n=ke(e,r,a,i),s=ke(e,r,a,t),l=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${l} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function qt(e,r,a,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=lt[e]||lt.obsidian,l=-135+$(t)*270,d=ke(50,50,39.6,l),c=ke(50,50,45.2,l),g=[];for(let o=0;o<=12;o++){let h=-135+270*o/12,w=o%2===0,b=ke(50,50,w?45.5:46.2,h),m=ke(50,50,w?49:48.2,h);g.push(`<line x1="${b.x.toFixed(2)}" y1="${b.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${w?.7:.36})" stroke-width="${w?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${Pe}"/>
        <stop offset="62%" stop-color="${mt}"/>
        <stop offset="100%" stop-color="${Re}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${bt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${d.x.toFixed(2)}" y1="${d.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${Re}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Re}"/>
    </g>
  `,n}var Kt="riffbox-studio",Yt=3,ze="kv",Be=null;function ft(){return Be||(Be=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=i=>{r||(r=!0,e(i))};try{let i=indexedDB.open(Kt,Yt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>a(i.result),i.onerror=()=>a(null),i.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),Be)}function Ze(e){return`pluginUserPresets:${e}`}function wt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,i]of Object.entries(e)){let t=Number(i);a&&Number.isFinite(t)&&(r[a]=t)}return r}function xt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${i}`,d=l,c=1;for(;a.has(d);)c+=1,d=`${l}-${c}`;a.add(d);let g=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:d,name:s,createdAt:g,values:wt(n.values)})}return r}function kt(e){return`riffbox:${Ze(e)}`}function qe(e){try{let r=window.localStorage.getItem(kt(e));return r?xt(JSON.parse(r)):[]}catch{return[]}}function Le(e,r){try{return window.localStorage.setItem(kt(e),JSON.stringify(r)),!0}catch{return!1}}async function Qt(e){let r=await ft();return r?new Promise(a=>{try{let i=r.transaction(ze,"readonly").objectStore(ze).get(Ze(e));i.onsuccess=()=>a(xt(i.result)),i.onerror=()=>a(qe(e))}catch{a(qe(e))}}):qe(e)}async function Jt(e,r){let a=await ft();return a?new Promise(i=>{try{let t=a.transaction(ze,"readwrite");t.objectStore(ze).put(JSON.parse(JSON.stringify(r)),Ze(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Le(e,r)),t.onabort=()=>i(Le(e,r))}catch{i(Le(e,r))}}):Le(e,r)}var pt=new WeakMap,Me=null,ct=0;function Xt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=Me;return r&&!r.node?(r.node=e,pt.set(e,r),Me=null,r):pt.get(e)??null}function Zt(e,r){if(!e)return;let a=Xt(e);a&&a.addControl(r)}function er(e){let r=[],a=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:wt(i.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function tr(e,r,a){let i=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=er(a.presets),n=[],s=[],l="__custom",d=!1,c=!1,g="",o=document.createElement("div");o.className="pp-wgk-presetbar",o.setAttribute("role","group"),o.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let w=document.createElement("button");w.type="button",w.className="pp-wgk-preset-arrow pp-wgk-preset-next",w.textContent="\u25B6",w.title="Next preset",w.setAttribute("aria-label","Next preset");let b=document.createElement("span");b.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",b.appendChild(m);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),o.append(h,b,w,S);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let x=document.createElement("input");x.type="text",x.className="pp-wgk-preset-input",x.maxLength=32,x.placeholder="Preset name",x.setAttribute("aria-label","New preset name"),x.autocomplete="off",x.spellcheck=!1;let y=document.createElement("button");y.type="submit",y.className="pp-wgk-preset-confirm",y.textContent="Save";let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-cancel",P.textContent="Cancel",f.append(x,y,P),r.append(o,f);let k=()=>[...t.map((E,u)=>({key:`f:${u}`,kind:"factory",name:E.name,values:E.values})),...n.map(E=>({key:`u:${E.id}`,kind:"user",name:E.name,values:E.values}))],v=()=>{let E=new Set,u=[];for(let _ of s)E.has(_.paramId)||(E.add(_.paramId),u.push(_));return u},N=()=>{let E={};for(let u of v()){let _=u.getValue();Number.isFinite(_)&&(E[u.paramId]=_)}return E},B=(E,u)=>Object.prototype.hasOwnProperty.call(E,u.paramId)&&Number.isFinite(E[u.paramId])?E[u.paramId]:u.defaultValue,L=E=>{let u=v();if(u.length===0)return!1;for(let _ of u){let V=_.getValue(),A=B(E.values,_);if(!Number.isFinite(V)||Math.abs(V-A)>Math.max(1e-4,Math.abs(A)*5e-4))return!1}return!0},p=()=>{let E=JSON.stringify([t.map(u=>u.name),n.map(u=>[u.id,u.name])]);if(E!==g){g=E,m.innerHTML="";let u=document.createElement("option");u.value="__custom",u.textContent="Custom",u.disabled=!0,m.appendChild(u);let _=document.createElement("optgroup");_.label="Factory Presets",t.forEach((A,I)=>{let z=document.createElement("option");z.value=`f:${I}`,z.textContent=A.name,_.appendChild(z)}),m.appendChild(_);let V=document.createElement("optgroup");if(V.label="User Saved Presets",n.length===0){let A=document.createElement("option");A.value="__none",A.textContent="No saved presets yet",A.disabled=!0,V.appendChild(A)}else n.forEach(A=>{let I=document.createElement("option");I.value=`u:${A.id}`,I.textContent=A.name,V.appendChild(I)});m.appendChild(V)}m.value=l,m.value!==l&&(m.value="__custom")},R=()=>{if(c||d)return;let u=k().find(_=>L(_));l=u?u.key:"__custom",p()},M=(E,u,_)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:E,presetKind:u,values:{..._}}}))}catch{}},F=E=>{c=!0;try{let u=new Map;for(let _ of v())u.set(_.paramId,B(E.values,_));for(let _ of s){let V=u.get(_.paramId);if(V!==void 0)try{_.apply(V)}catch{}}}finally{c=!1}l=E.key,p(),M(E.name,E.kind,N())},T=E=>{let u=k();if(u.length===0)return;let _=u.findIndex(I=>I.key===l),V=_<0?E>0?0:u.length-1:(_+E+u.length)%u.length;F(u[V]);let A=m.value;m.value=A};h.addEventListener("click",()=>T(-1)),w.addEventListener("click",()=>T(1)),m.addEventListener("change",()=>{let E=k().find(u=>u.key===m.value);E?F(E):p()});let me="",le=()=>{let E=k().find(_=>_.key===l),u=`My Preset ${n.length+1}`;E&&E.name.toLowerCase()!=="init"&&(u=`${E.name} Custom`),n.some(_=>_.name.toLowerCase()===u.toLowerCase())&&(u=`My Preset ${n.length+1}`),me=u,x.value=u,f.hidden=!1,window.setTimeout(()=>{try{x.focus({preventScroll:!0}),x.select()}catch{}},0)},Z=()=>{f.hidden=!0},be=(E,u)=>{S.textContent=E,S.dataset.state=u?"saved":"error",window.setTimeout(()=>{d||(S.textContent="+ Save",delete S.dataset.state)},1300)},D=async()=>{let E=x.value.trim().slice(0,32)||me||`My Preset ${n.length+1}`,u=N(),_=n.find(I=>I.name.toLowerCase()===E.toLowerCase()),V="";if(_)_.values=u,_.createdAt=Date.now(),V=`u:${_.id}`;else{ct+=1;let I=`p${Date.now().toString(36)}${ct.toString(36)}`;n.push({id:I,name:E,values:u,createdAt:Date.now()}),V=`u:${I}`}let A=await Jt(i,n);d||(Z(),l=V,p(),be(A?"Saved":"Save failed",A),M(E,"user",u))};S.addEventListener("click",()=>{if(!f.hidden){Z();return}le()}),P.addEventListener("click",()=>{Z();try{S.focus({preventScroll:!0})}catch{}}),x.addEventListener("keydown",E=>{E.key==="Escape"&&(E.preventDefault(),Z())}),f.addEventListener("submit",E=>{E.preventDefault(),D()});let ee=()=>{window.setTimeout(R,0)};e.addEventListener("pointerup",ee),e.addEventListener("keyup",ee),e.addEventListener("wheel",()=>window.setTimeout(R,30),{passive:!0});let pe={node:null,element:o,addControl:E=>{s.push(E)}};return Me=pe,p(),(async()=>{let E=await Qt(i);if(d)return;n=E;let u=k();l.startsWith("u:")&&!u.some(_=>_.key===l)&&(l="__custom"),p(),R()})(),{element:o,destroy:()=>{d=!0,Me===pe&&(Me=null),e.removeEventListener("pointerup",ee),e.removeEventListener("keyup",ee)}}}function vt(e){ve("pp-wgk-base",We);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let o=document.createElement("span");o.className=`pp-wgk-screw pp-wgk-screw--${g}`,r.appendChild(o)}let a=document.createElement("div");a.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),a.appendChild(i),e.subtitle){let g=Qe(e.subtitle);g.className="pp-wgk-subtitle",a.appendChild(g)}let l=tr(r,a,e);r.appendChild(a);let d=null;e.tagline&&(d=document.createElement("div"),d.className="pp-wgk-tagline",d.textContent=e.tagline,r.appendChild(d));let c=document.createElement("div");return c.className="pp-wgk-body",r.appendChild(c),{root:r,body:c,header:a,titleEl:t,taglineEl:d,presetBar:l.element}}function yt(e=2,r={}){ve("pp-wgk-base",We);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function _t(e){ve("pp-wgk-base",We);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var Ke=0;function rr(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function ar(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function Et(e,r,a,i={}){ve("pp-wgk-base",We),Ke+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Ke}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||Pe,s=i.size||70,l=i.cap||"obsidian",d=i.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":mt),c=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${s}px`),g.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let M=Qe(c.toUpperCase());M.className="pp-wgk-knob-label",M.title=c,g.appendChild(M)}let o=document.createElement("div");o.className="pp-wgk-knob-stage",o.tabIndex=0,o.setAttribute("role","slider"),o.setAttribute("aria-label",c);let h=ue(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),w=qt(l,n,d,Ke,h);o.appendChild(w),g.appendChild(o);let b=null;i.showValue!==!1&&(b=Qe(""),b.className="pp-wgk-knob-value",g.appendChild(b));let m=w.querySelector(".pp-wgk-knob-arc"),S=w.querySelector(".pp-wgk-knob-arc-glow"),f=w.querySelector(".pp-wgk-knob-pointer"),x=document.createElement("span");x.className="pp-wgk-knob-aura",x.setAttribute("aria-hidden","true"),o.insertBefore(x,w),e&&cr(e,g,o,S,m,n);let y=Number(t.minValue),P=Number(t.maxValue),k=Number(t.defaultValue),v=Ne(t,ue(t,Number.isFinite(a)?a:k)),N=()=>{let M=ue(t,v),F=-135+M*270;if(m&&S)if(M>.004){let T=bt(50,50,41.5,-135,F);m.setAttribute("d",T),S.setAttribute("d",T),m.style.opacity="1",S.style.opacity="0.7"}else m.setAttribute("d",""),S.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${F.toFixed(2)} 50 50)`),b&&(b.textContent=ot(t,v)),o.setAttribute("aria-valuemin",String(y)),o.setAttribute("aria-valuemax",String(P)),o.setAttribute("aria-valuenow",String(v)),o.setAttribute("aria-valuetext",ot(t,v))},B=(M,F=!1)=>{if(!Number.isFinite(M))return;let T=Ne(t,ue(t,M));if(!F&&Math.abs(T-v)<1e-12){N();return}v=T,N(),F&&(i.onInput?i.onInput(v):jt(e,t.id,v),ar(g,t.id,v))},L=(M,F=!1)=>B(Ne(t,$(M)),F),p=null;o.addEventListener("pointerdown",M=>{if(!(M.button!==void 0&&M.button!==0)){p={pointerId:M.pointerId,startY:M.clientY,startNorm:ue(t,v)};try{o.setPointerCapture(M.pointerId)}catch{}o.style.cursor="grabbing",o.focus({preventScroll:!0}),M.preventDefault()}}),o.addEventListener("pointermove",M=>{if(!p||p.pointerId!==M.pointerId)return;let F=M.shiftKey?480:150;L(p.startNorm+(p.startY-M.clientY)/F,!0)});let R=M=>{!p||M&&p.pointerId!==M.pointerId||(p=null,o.style.cursor="ns-resize")};return o.addEventListener("pointerup",R),o.addEventListener("pointercancel",R),o.addEventListener("lostpointercapture",R),o.addEventListener("wheel",M=>{M.preventDefault();let F=ue(t,v),T=(M.deltaY<0?1:-1)*(M.shiftKey?.008:.025);L(F+T,!0)},{passive:!1}),o.addEventListener("dblclick",()=>B(k,!0)),o.addEventListener("keydown",M=>{let F=ue(t,v);if(M.key==="ArrowUp"||M.key==="ArrowRight")F+=M.shiftKey?.1:.02;else if(M.key==="ArrowDown"||M.key==="ArrowLeft")F-=M.shiftKey?.1:.02;else if(M.key==="PageUp")F+=.1;else if(M.key==="PageDown")F-=.1;else if(M.key==="Home")F=0;else if(M.key==="End")F=1;else return;M.preventDefault(),L(F,!0)}),e&&Zt(e,{paramId:t.id,getValue:()=>v,apply:M=>B(M,!0),defaultValue:k}),rr(g,t.id,M=>B(M,!1)),N(),{el:g,info:t,getValue:()=>v,setValue:B,setFromCode:M=>{Number.isFinite(M)&&(v=Ne(t,ue(t,M)),N())}}}var he=32,Q=64,dt=new WeakMap;function nr(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function ut(e,r=0,a=1){let i=Number(e);return Number.isFinite(i)?oe(i,r,a):r}function gt(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(he),wave:new Float32Array(Q),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function ir(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let i=r.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(a=i)}}catch{}if(!a)try{let i=r&&r.context;if(i&&typeof i.createAnalyser=="function"&&typeof r.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function sr(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,i=null;try{a&&typeof a.getMeterState=="function"&&(i=a.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let d of s){let c=Number(i[d]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let d of l){let c=Number(i[d]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=ut(t),e.meterPeak=ut(n)}function or(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let i=e.lastSample>0?oe((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,ir(e),sr(e,r);let t=0,n=0,s=0,l=0,d=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,x=0,y=0;for(let k=0;k<f.length;k++){let v=f[k];x+=v*v;let N=v<0?-v:v;N>y&&(y=N)}t=Math.sqrt(x/Math.max(1,f.length)),n=y;let P=Math.max(1,Math.floor(f.length/Q));for(let k=0;k<Q;k++)a.wave[k]=oe(f[Math.min(f.length-1,k*P)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,x=0,y=0;for(let k=0;k<f.length;k++){let v=(f[k]-128)/128;x+=v*v;let N=v<0?-v:v;N>y&&(y=N)}t=Math.sqrt(x/Math.max(1,f.length)),n=y;let P=Math.max(1,Math.floor(f.length/Q));for(let k=0;k<Q;k++)a.wave[k]=oe(((f[Math.min(f.length-1,k*P)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let f=e.freq.length,x=Math.max(2,Math.floor(f*.06)),y=Math.max(x+1,Math.floor(f*.28)),P=Math.max(y+1,Math.floor(f*.82)),k=(v,N)=>{let B=0,L=Math.min(f,N);for(let p=v;p<L;p++)B+=e.freq[p];return L>v?B/(L-v)/255:0};s=k(1,x),l=k(x,y),d=k(y,P);for(let v=0;v<he;v++){let N=v/he,B=(v+1)/he,L=Math.max(1,Math.floor(1+Math.pow(N,1.8)*(f-2))),p=Math.max(L+1,Math.floor(1+Math.pow(B,1.8)*(f-2))),R=0;for(let M=L;M<Math.min(f,p);M++)R=Math.max(R,e.freq[M]);a.spectrum[v]=Math.pow(R/255,.82)}}}catch{}let g=$(Math.max(t*2.8,e.meterLevel));n=$(Math.max(n*1.35,e.meterPeak,g*.82));let o=g>.014||n>.03;if(!c)for(let f=0;f<he;f++){let x=o?n*Math.pow(1-f/he,.8)*(.55+.45*Math.sin(r*.004+f*.7)):0;a.spectrum[f]+=(Math.max(0,x)-a.spectrum[f])*.25}let h=oe(i*28,.05,.7),w=oe(i*6.5,.02,.25);a.level+=(g-a.level)*(g>a.level?h:w),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-i*5.2)),a.bass+=($(s*1.25)-a.bass)*(s>a.bass?.45:.16),a.mid+=($(l*1.2)-a.mid)*(l>a.mid?.45:.16),a.high+=($(d*1.35)-a.high)*(d>a.high?.45:.16),a.active=o,a.time=r/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let b=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let m=$(Math.max(b*2.2,(n-e.slowLevel*.55)*1.15));a.transient=m,m>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-i*4.8);let S=o?a.level*.55+a.peak*.65:0;return e.springVel+=(S-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=$(Math.max(e.kick,e.spring*.55)),a}function lr(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=gt(e);return a.triedAnalyser=!0,a}let r=dt.get(e);return r||(r=gt(e),dt.set(e,r)),r}function De(e){let r=lr(e);return or(r,nr())}var Ee=[],pr=new WeakMap,ht=new WeakMap,Je=new WeakMap,Se=0,Te=0;function cr(e,r,a,i,t,n){Ee.push({node:e,el:r,stage:a,glowEl:i,arcEl:t,accent:n,deadFrames:0}),mr()}function dr(e){let r=(e||Pe).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Ye(e,r){let[a,i,t]=dr(e);return`rgba(${a},${i},${t},${$(r).toFixed(3)})`}function ur(e,r){if(!e||ht.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",a.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(Q),new Float32Array(Q),new Float32Array(Q)],deadFrames:0};r.overlayList.push(n),ht.set(e,n)}function gr(e,r,a,i){let t=Je.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Je.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ur(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function hr(e,r,a){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,l=t.height;n.clearRect(0,0,s,l);let d=a/1e3,c=r.level,g=r.peak,o=Math.min(1.4,r.spring),h=$(c*.62+o*.48+g*.18),w=Pe;e.trails.pop();let b=new Float32Array(Q);for(let k=0;k<Q;k++){let v=r.wave[k]||0,N=Math.sin(d*2.2+k*.36)*.14+Math.sin(d*3.7+k*.91)*.05;b[k]=v*(.35+g*.9+o*.35)+N*(r.active?.25:.55)}e.trails.unshift(b),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let m=l*.58,S=l*(.04+Math.min(.14,h*.1+g*.055));for(let k=e.trails.length-1;k>=0;k--){let v=e.trails[k],N=(.1+h*.32)*(1-k*.3);n.beginPath();for(let B=0;B<Q;B++){let L=B/(Q-1)*s,p=m+v[B]*S;B===0?n.moveTo(L,p):n.lineTo(L,p)}n.strokeStyle=Ye(w,N),n.lineWidth=Math.max(.7,(.8+h*1.35)*(1-k*.2)*(s/480)),n.lineJoin="round",n.shadowColor=w,n.shadowBlur=4+g*8+o*5,n.stroke()}let f=he,x=Math.max(1,s*.0035),y=Math.max(1.2,(s-x*(f-1))/f-x),P=l*(.06+Math.min(.2,h*.15+o*.06));for(let k=0;k<f;k++){let v=r.spectrum[k]||0;!r.active&&v<.01&&(v=.05+.05*Math.max(0,Math.sin(d*2.4+k*.55)));let N=Math.pow($(v),.85)*(.35+h*.75),B=Math.max(1,N*P),L=k*(y+x),p=n.createLinearGradient(0,l,0,l-B);p.addColorStop(0,Ye(Pe,.08+h*.18)),p.addColorStop(.65,Ye(Re,.2+h*.3)),p.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),n.fillStyle=p,n.shadowColor=w,n.shadowBlur=2+g*5,n.fillRect(L,l-B,y,B)}n.restore()}function Xe(e){Se=0;let r=!1;for(let a=Ee.length-1;a>=0;a--){let i=Ee[a];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Ee.splice(a,1);continue}i.deadFrames=0,r=!0;let t=i.el.closest(".pp-wgk");t&&gr(t,i.node,i.accent,e);let n=De(i.node),s=$(n.level*.52+n.peak*.42+n.kick*.55),l=oe(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",l.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=oe(.28+n.level*.32+l*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${i.accent})`:"")}Ee.forEach(a=>{if(!a.el.isConnected)return;let i=a.el.closest(".pp-wgk");if(!i)return;let t=Je.get(i);if(!t)return;let n=De(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(r=!0,hr(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let l=pr.get(s);if(!l)continue;let d=Number(s.dataset.ppSet||"0");e-d>160&&l.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",$(n.level*.5+n.kick*.7).toFixed(3))}}),r?(Te=0,Se=requestAnimationFrame(Xe)):(Te+=1,Te<40&&(Se=requestAnimationFrame(Xe)))}function mr(){typeof requestAnimationFrame=="function"&&(Se||(Te=0,Se=requestAnimationFrame(Xe)))}var Mt={identifier:"com.riffbox.wam.portal-grain",name:"PocketProd Portal Grain",vendor:"PocketProd.",description:"Real-time granular delay with pitch-shifted (-12 to +12 st), reversed and stereo-scattered micro-grains, grain size, density, feedback and mix.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","granular","grain","delay","pitch","reverse","stereo","portal"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},br=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=a,n=Math.PI,s=(c,g,o)=>c<g?g:c>o?o:c,l=c=>c>1?1+Math.tanh(c-1)*.15:c<-1?-1-Math.tanh(-c-1)*.15:c;class d extends i{constructor(g){super(g),this._blocks=0}_generateWamParameterInfo(){return{size:new t("size",{type:"float",label:"Grain Size",defaultValue:90,minValue:10,maxValue:350,exponent:.5,units:"ms"}),density:new t("density",{type:"float",label:"Density",defaultValue:22,minValue:4,maxValue:64,exponent:.5,units:"/s"}),pitch:new t("pitch",{type:"float",label:"Pitch Shift",defaultValue:0,minValue:-12,maxValue:12,discreteStep:1,units:"st"}),reverse:new t("reverse",{type:"float",label:"Reverse Mix",defaultValue:.5,minValue:0,maxValue:1,units:""}),scatter:new t("scatter",{type:"float",label:"Stereo Scatter",defaultValue:.8,minValue:0,maxValue:1,units:""}),feedback:new t("feedback",{type:"float",label:"Feedback",defaultValue:.35,minValue:0,maxValue:.85,units:""}),mix:new t("mix",{type:"float",label:"Dry / Wet Mix",defaultValue:.65,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let g=r.sampleRate||48e3;this._sr=g;let o=Math.ceil(g*3.2)+64;this._size=o,this._ringL=new Float32Array(o),this._ringR=new Float32Array(o),this._write=0,this._spawnAcc=0,this._rng=2654435769,this._grains=[];for(let h=0;h<64;h++)this._grains.push({active:!1,age:0,len:1,pos:0,step:0,panL:1,panR:1,level:1});this._blocks=0,this._meter={active:0,phase:0,size:90,density:22,pitch:0,reverse:.5,scatter:.8,mix:.65}}_nextRandom(){let g=this._rng|0;return g=Math.imul(g,1664525)+1013904223|0,this._rng=g,(g>>>0)/4294967296}_readRing(g,o){let h=this._size,w=o%h;w<0&&(w+=h);let b=w|0,m=w-b,S=b+1>=h?0:b+1,f=g[b],x=g[S];return f+(x-f)*m}_spawnGrain(g,o,h,w,b,m,S){let f=null,x=this._grains;for(let R=0;R<x.length;R++)if(!x[R].active){f=x[R];break}if(!f)return;let y=()=>this._nextRandom(),P=Math.max(32,Math.floor(h*o*(.72+.56*y()))),k=Math.abs(w),v=Math.min(this._size-96,P*k),N=Math.floor(y()*o*.04),B=y()<b,p=((y()*2-1)*m+1)*n*.25;f.active=!0,f.age=0,f.len=P,f.pos=B?g-N:g-v-N,f.step=B?-w:w,f.panL=Math.cos(p)*1.15,f.panR=Math.sin(p)*1.15,f.level=S}_process(g,o,h,w){let b=h[0],m=w[0];if(!m||m.length===0)return;let S=this._sr||r.sampleRate||48e3,f=this._parameterInterpolators,x=A=>f[A].values[g],y=s(x("size"),10,350),P=y/1e3,k=s(x("density"),4,64),v=s(x("pitch"),-12,12),N=s(x("reverse"),0,1),B=s(x("scatter"),0,1),L=s(x("feedback"),0,.85),p=s(x("mix"),0,1),R=Math.pow(2,v/12),M=k*P,F=.72+.24*Math.min(1,M/1.6),T=!!(b&&b.length>0),me=T?b.length:0,le=T?b[0]:null,Z=T&&me>1?b[1]:le,be=m[0],D=m.length>1?m[1]:null,ee=this._ringL,pe=this._ringR,fe=this._size,E=this._grains,u=this._write,_=this._spawnAcc;for(let A=g;A<o;A++){let I=le?le[A]:0,z=Z?Z[A]:I,j=Number.isFinite(I)?I:0,ge=Number.isFinite(z)?z:0;if(_+=k/S,_>=1){_-=1;let O=u-1;this._spawnGrain(O,S,P,R,N,B,F)}let ce=0,de=0;for(let O=0;O<E.length;O++){let W=E[O];if(!W.active)continue;let K=.5-.5*Math.cos(2*n*W.age/W.len),Oe=this._readRing(ee,W.pos),te=this._readRing(pe,W.pos);ce+=Oe*W.panL*K*W.level,de+=te*W.panR*K*W.level,W.age++,W.pos+=W.step,W.age>=W.len&&(W.active=!1)}ce=Math.tanh(ce*1.05)/1.05,de=Math.tanh(de*1.05)/1.05;let ye=j+L*ce,_e=ge+L*de;ee[u]=Number.isFinite(ye)?ye:0,pe[u]=Number.isFinite(_e)?_e:0,u++,u>=fe&&(u=0);let q=j*(1-p)+ce*p,ae=ge*(1-p)+de*p;Number.isFinite(q)||(q=0),Number.isFinite(ae)||(ae=0),be[A]=l(q),D&&(D[A]=l(ae))}this._write=u,this._spawnAcc=_;let V=0;for(let A=0;A<E.length;A++)E[A].active&&V++;if(this._meter={active:V,phase:u/fe,size:y,density:k,pitch:v,reverse:N,scatter:B,mix:p},this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{active:V,phase:u/fe,size:y,density:k,pitch:v,reverse:N,scatter:B,mix:p}})}catch{}}}}if(!a.PocketProdPortalGrainProcessor){a.PocketProdPortalGrainProcessor=d;try{r.registerProcessor(e,d)}catch(c){console.warn(c)}}return d},$e=class extends st{static async addModules(r,a){await super.addModules(r,a),await se(r.audioWorklet,br,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={active:0,phase:0,size:90,density:22,pitch:0,reverse:.5,scatter:.8,mix:.65},this.port.addEventListener("message",a=>{let i=a.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},et=class extends at{constructor(r,a){super(r,a),Object.assign(this._descriptor,Mt)}async createAudioNode(){await $e.addModules(this.audioContext,this.moduleId);let r=new $e(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},i={};try{let[u,_]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=u||{},i=_||{}}catch(u){console.warn("Portal Grain GUI could not read parameters",u)}let t=new Map;for(let u of Object.values(a)){if(!u||typeof u!="object")continue;let _=typeof u.id=="string"&&u.id?u.id:"";_&&t.set(_,{...u,id:_})}let n=u=>{let _=i[u]?.value;return Number.isFinite(_)?_:t.get(u)?.defaultValue??0},s=u=>Math.max(0,Math.min(1,Number.isFinite(u)?u:0)),d=vt({title:"Portal Grain",subtitle:"GRANULAR DELAY",tagline:"Real-time granular delay with pitched, reversed and stereo-scattered micro-grains.",accent:"#c084fc",variant:"obsidian",screws:!0,presetId:Mt.identifier,presets:[{name:"Soft Cloud",values:{size:160,density:14,pitch:0,reverse:.6,scatter:.9,feedback:.25,mix:.55}},{name:"Shimmer Up",values:{size:55,density:38,pitch:7,reverse:.2,scatter:.85,feedback:.4,mix:.7}},{name:"Reverse Swell",values:{size:220,density:18,pitch:0,reverse:1,scatter:.75,feedback:.5,mix:.75}},{name:"Glitch Stutter",values:{size:24,density:60,pitch:-5,reverse:.35,scatter:.45,feedback:.62,mix:.8}},{name:"Deep Drift",values:{size:300,density:8,pitch:-12,reverse:.5,scatter:1,feedback:.6,mix:.6}},{name:"Granular Cloud",values:{size:120,density:26,pitch:0,reverse:.45,scatter:.95,feedback:.42,mix:.65}},{name:"Octave Up Wash",values:{size:85,density:32,pitch:12,reverse:.3,scatter:.9,feedback:.5,mix:.6}},{name:"Dark Grain",values:{size:280,density:10,pitch:-12,reverse:.75,scatter:.8,feedback:.7,mix:.7}}]}),c=d.root,g=d.body;c.classList.add("pp-po"),c.style.background="radial-gradient(120% 95% at 18% 0%, rgba(126,34,206,0.34), transparent 58%), radial-gradient(95% 80% at 88% 8%, rgba(192,132,252,0.24), transparent 58%), linear-gradient(165deg, #200f38 0%, #0a0616 52%, #180d2b 100%)",c.style.borderColor="rgba(192,132,252,0.28)",c.style.boxShadow="0 12px 26px rgba(3,0,14,0.48)",c.style.setProperty("--wgk-ink","#f5ecff"),c.style.setProperty("--wgk-ink-soft","#b7a4d6"),c.style.setProperty("--wgk-line","rgba(192,132,252,0.24)"),c.style.setProperty("--wgk-inset","rgba(9,4,22,0.5)"),c.style.setProperty("--wgk-value-bg","rgba(12,5,28,0.9)"),ve("pp-po-style",`.pp-po .pp-wgk-tagline{color:#c4b5e8;}
.pp-po-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(192,132,252,0.28);background:#080414;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(3,0,14,0.5);}
.pp-po-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:7px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.26);background:linear-gradient(180deg, rgba(54,26,88,0.5), rgba(15,7,30,0.64));font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-po-readout span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#f3e8ff;letter-spacing:0.02em;}
.pp-po-readout span:last-child{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#e9d5ff;letter-spacing:0.04em;}
.pp-po-card{display:flex;flex-direction:column;gap:8px;min-width:0;padding:9px;border-radius:12px;border:1px solid rgba(192,132,252,0.20);background:linear-gradient(180deg, rgba(40,20,66,0.42), rgba(10,5,22,0.48));}
.pp-po-hint{font-size:9px;line-height:1.4;color:#a493c2;}
.pp-po-hint b{color:#e9d5ff;font-weight:700;}
@media (max-width:350px){.pp-po .pp-wgk-title-wrap{flex-basis:100%;}.pp-po .pp-wgk-subtitle{text-align:left;}.pp-po .pp-wgk-tagline{font-size:8.5px;}}`);let o=document.createElement("canvas");o.width=480,o.height=238,o.className="pp-po-canvas",o.setAttribute("aria-label","Portal Grain live grain cloud visualizer"),g.appendChild(o);let h=document.createElement("div");h.className="pp-po-readout";let w=document.createElement("span");w.textContent="GRANULAR DELAY \xB7 90 ms \xB7 22 /s";let b=document.createElement("span");b.textContent="PITCH +0 st \xB7 ACTIVE 0",h.append(w,b),g.appendChild(h),g.appendChild(_t("Grain Engine"));let m=document.createElement("div");m.className="pp-po-card";let S=yt(4,{gap:"9px 6px",narrowCols:2}),f=new Map,x=u=>`${Math.round(u*100)}%`,y=u=>`${Math.round(u)} ms`,P=u=>`${Math.round(u)} /s`,k=u=>`${u>0?"+":""}${u.toFixed(0)} st`,v=(u,_,V,A,I)=>{let z=t.get(u);if(!z)return null;let j=Et(r,z,n(u),{accent:_,format:V,size:A,cap:"obsidian",label:I});return f.set(u,j),S.appendChild(j.el),j};v("size","#c084fc",y,56),v("density","#a78bfa",P,56),v("pitch","#f472b6",k,56),v("feedback","#c084fc",x,56),v("reverse","#f0abfc",x,56),v("scatter","#22d3ee",x,56,"Scatter"),v("mix","#f2ede2",x,56,"Mix"),m.appendChild(S);let N=document.createElement("div");N.className="pp-po-hint",N.innerHTML="<b>DRAG</b> the knobs to set grain size, density, pitch, reverse mix, stereo scatter and feedback. Grains drift through the ring buffer above in real time.",m.appendChild(N),g.appendChild(m);let B=u=>{let _=u&&u.detail&&u.detail.data;if(!_||!_.id)return;let V=t.get(_.id);if(!V)return;let A=Number(_.value);if(!Number.isFinite(A))return;_.normalized&&(A=V.minValue+A*(V.maxValue-V.minValue));let I=f.get(_.id);I&&I.setFromCode(A)};r.addEventListener("wam-automation",B);let L=(u,_)=>{let V=f.get(u);return V&&Number.isFinite(V.getValue())?V.getValue():n(u)||_},p=o.getContext("2d"),R=0,M=!0,F=0,T=0,me=0,le=-1,Z="",be="",D=u=>u-Math.floor(u),ee=[],pe=["#f0abfc","#c084fc","#67e8f9","#f9a8d4"];for(let u=0;u<48;u++)ee.push({u:D(Math.sin(u*91.17+3.3)*43758.5453),v:D(Math.sin(u*53.71+7.9)*28461.337),phase:D(Math.sin(u*17.42+1.7)*9173.21)*Math.PI*2,size:1.1+D(Math.sin(u*33.9)*1234.5)*3.4,vy:.55+D(Math.sin(u*71.3)*932.1)*1.1,vx:(D(Math.sin(u*19.7)*557.3)-.5)*.022,tw:1.1+D(Math.sin(u*44.1)*771.1)*2.2,color:pe[u%pe.length]});let fe=(u,_,V,A)=>{let I=`GRANULAR DELAY \xB7 ${Math.round(u)} ms \xB7 ${Math.round(_)} /s`,z=`PITCH ${V>0?"+":""}${V.toFixed(0)} st \xB7 ACTIVE ${A}`;I!==Z&&(Z=I,w.textContent=I),z!==be&&(be=z,b.textContent=z)},E=()=>{if(!M)return;F+=.016;let u=typeof r.getMeterState=="function"?r.getMeterState()||{}:{},V=(Number.isFinite(u.phase)?u.phase:F*.08%1)-T;V<-.5?V+=1:V>.5&&(V-=1),T=(T+V*.2+1)%1;let A=Number.isFinite(u.active)?Math.max(0,Math.round(u.active)):0,I=De(r),z=L("size",90),j=L("density",22),ge=L("pitch",0),ce=s(L("reverse",.5)),de=s(L("scatter",.8)),ye=s(L("feedback",.35)),_e=s(L("mix",.65));if((me++%12===0||A!==le)&&(fe(z,j,ge,A),le=A),p){let q=o.width,ae=o.height,O=22,W=22,K=28,Oe=28,te=q-O-W,ne=ae-K-Oe,re=K+ne*.5;p.clearRect(0,0,q,ae);let Ae=p.createRadialGradient(q*.5,re,10,q*.5,re,q*.72);Ae.addColorStop(0,"#24103f"),Ae.addColorStop(.55,"#0d061c"),Ae.addColorStop(1,"#05020e"),p.fillStyle=Ae,p.fillRect(0,0,q,ae),p.fillStyle="rgba(255,255,255,0.022)",p.fillRect(O,K,te,ne),p.strokeStyle="rgba(192,132,252,0.12)",p.lineWidth=1;for(let C=0;C<=4;C++){let Y=O+te*C/4;p.beginPath(),p.moveTo(Y,K),p.lineTo(Y,K+ne),p.stroke()}p.strokeStyle="rgba(255,255,255,0.08)",p.beginPath(),p.moveTo(O,re),p.lineTo(O+te,re),p.stroke();let Ce=O+T*te,Ge=Math.min(ne*.5,38+z*.075);for(let C=0;C<4;C++){let Y=Ge*(.55+C*.24)+Math.sin(F*2.1+C*.9)*3;p.strokeStyle=C%2===0?`rgba(192,132,252,${.24-C*.035})`:`rgba(244,114,182,${.18-C*.025})`,p.lineWidth=C===0?1.6:1,p.setLineDash(C===2?[4,5]:[]),p.beginPath(),p.ellipse(Ce,re,Y,Y*.66,0,0,Math.PI*2),p.stroke()}p.setLineDash([]);let Ve=p.createRadialGradient(Ce,re,2,Ce,re,Ge*.85);Ve.addColorStop(0,`rgba(244,114,182,${.16+_e*.14})`),Ve.addColorStop(.6,"rgba(126,34,206,0.08)"),Ve.addColorStop(1,"rgba(20,6,40,0)"),p.fillStyle=Ve,p.beginPath(),p.arc(Ce,re,Ge*.85,0,Math.PI*2),p.fill(),p.beginPath();let St=ne*(.13+I.level*.08+I.spring*.07);for(let C=0;C<=140;C++){let Y=C/140,we=O+Y*te,U=re+Math.sin(Y*Math.PI*7+F*2)*St;C===0?p.moveTo(we,U):p.lineTo(we,U)}p.save(),p.strokeStyle=`rgba(167,139,250,${.2+I.level*.3})`,p.lineWidth=1.4,p.shadowColor="#c084fc",p.shadowBlur=4+I.spring*12,p.stroke(),p.restore(),p.save(),p.globalCompositeOperation="lighter";let Pt=.55+I.level*.65+I.spring*.65+I.peak*.35;for(let C of ee){let Y=D(C.u+F*C.vx*(.5+j/64)+Math.sin(F*.8+C.phase)*.018),we=D(C.v-F*.014*C.vy),U=O+Y*te,J=K+we*ne+Math.sin(F*1.6+C.phase)*3,xe=.55+.45*Math.sin(F*C.tw+C.phase),ie=C.size*(.72+I.spring*.55)*(.75+xe*.45),H=Math.min(1,(.2+.5*xe)*Pt*(.45+_e*.55)),G=p.createRadialGradient(U,J,0,U,J,ie*4.6);G.addColorStop(0,`rgba(255,244,255,${H})`),G.addColorStop(.28,C.color),G.addColorStop(1,"rgba(20,6,40,0)"),p.globalAlpha=.55,p.fillStyle=G,p.beginPath(),p.arc(U,J,ie*4.6,0,Math.PI*2),p.fill(),p.globalAlpha=Math.min(1,H+.15),p.fillStyle="#fdf4ff",p.shadowColor=C.color,p.shadowBlur=6+I.spring*10,p.beginPath(),p.arc(U,J,ie*.62,0,Math.PI*2),p.fill(),p.shadowBlur=0,p.strokeStyle=C.color,p.globalAlpha=H*.6,p.lineWidth=.8,p.beginPath(),p.moveTo(U-ie*2.1,J),p.lineTo(U+ie*2.1,J),p.moveTo(U,J-ie*2.1),p.lineTo(U,J+ie*2.1),p.stroke()}p.restore(),p.globalAlpha=1;let At=Math.min(46,9+z*.085),tt=.35+.65*Math.min(1,(A+j*.3)/18),Ct=.022+j*.0011,Vt=Math.min(56,Math.max(24,Math.round(20+j*1.1))),Ft=ge/12*ne*.06;for(let C=0;C<Vt;C++){let Y=D(Math.sin(C*12.9898+4.1414)*43758.5453),we=D(Math.sin(C*78.233+1.2345)*24634.6345),U=D(Math.sin(C*39.425+2.718)*12345.678),J=C%3===0?-1:1,xe=(Y+F*Ct*J*(.7+C%5*.12))%1;xe<0&&(xe+=1);let ie=(U*2-1)*de,H=re+ie*ne*.42+Math.sin(F*1.7+C)*1.6+Ft*(.5+U),G=O+xe*te,X=At*(.65+C%4*.14),He=we<ce,rt=tt*(.28+.5*Math.abs(Math.sin(C*2.3+F*.6))),je=He?"#f0abfc":C%2===0?"#c084fc":"#67e8f9";ye>.05&&(p.globalAlpha=rt*ye*.38,p.fillStyle=je,p.beginPath(),p.ellipse(G-J*X*.85,H,X*.46,2,0,0,Math.PI*2),p.fill()),p.globalAlpha=rt,p.fillStyle=je,C%4===0&&(p.shadowColor=je,p.shadowBlur=7),p.beginPath(),p.ellipse(G,H,X*.5,2.3,0,0,Math.PI*2),p.fill(),p.shadowBlur=0,p.globalAlpha=Math.min(1,tt*.8),p.strokeStyle=He?"#f5d0fe":"#ddd6fe",p.lineWidth=1,p.beginPath(),He?(p.moveTo(G-X*.5,H),p.lineTo(G-X*.5-4,H-2.4),p.moveTo(G-X*.5,H),p.lineTo(G-X*.5-4,H+2.4)):(p.moveTo(G+X*.5,H),p.lineTo(G+X*.5+4,H-2.4),p.moveTo(G+X*.5,H),p.lineTo(G+X*.5+4,H+2.4)),p.stroke()}p.globalAlpha=1;let Ue=O+T*te;p.save(),p.shadowColor="#f0abfc",p.shadowBlur=10,p.strokeStyle="rgba(255,255,255,0.62)",p.lineWidth=1.6,p.beginPath(),p.moveTo(Ue,K),p.lineTo(Ue,K+ne),p.stroke(),p.fillStyle="#fdf4ff",p.beginPath(),p.arc(Ue,K,4,0,Math.PI*2),p.fill(),p.restore(),p.font='700 13px "JetBrains Mono", ui-monospace, monospace',p.fillStyle="#e9d5ff",p.textAlign="left",p.textBaseline="top",p.fillText(`GRAIN CLOUD \xB7 ACTIVE ${A}`,12,8),p.fillStyle="#f3e8ff",p.textAlign="right",p.fillText(`GRAIN ${Math.round(z)} ms`,q-12,8),p.font='700 11px "JetBrains Mono", ui-monospace, monospace',p.fillStyle="rgba(216,180,254,0.82)",p.textBaseline="bottom",p.textAlign="left",p.fillText(`PITCH ${ge>0?"+":""}${ge.toFixed(0)} st \xB7 REV ${Math.round(ce*100)}%`,12,ae-6),p.textAlign="right",p.fillText(`DENSITY ${Math.round(j)}/s \xB7 SCATTER ${Math.round(de*100)}%`,q-12,ae-6)}R=requestAnimationFrame(E)};return R=requestAnimationFrame(E),c.disconnectGui=()=>{M=!1,cancelAnimationFrame(R),r.removeEventListener("wam-automation",B)},c}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{et as default};
