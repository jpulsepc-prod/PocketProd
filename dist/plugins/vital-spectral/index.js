var Ea=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(t,r,n){return new this(t,r).initialize(n)}constructor(t,r){this._groupId=t,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(t){this._audioNode=t}get initialized(){return this._initialized}set initialized(t){this._initialized=t}async createAudioNode(t){throw new TypeError("createAudioNode() not provided")}async initialize(t){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let t=this._guiModuleUrl;if(!t)throw new TypeError("Gui module not found");return import(t)}async _loadDescriptor(){let t=this._descriptorUrl;if(!t)throw new TypeError("Descriptor not found");let n=await(await fetch(t)).json();return Object.assign(this._descriptor,n),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:t}=await this._loadGui();return t(this)}destroyGui(){}},Jt=Ea,Sa=t=>{let r=globalThis;class n{static getStorageForCapacity(a,s){if(!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(a+1)*s.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(a,s){if(!s.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=s,this._capacity=(a.byteLength-8)/s.BYTES_PER_ELEMENT,this.buf=a,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new s(this.buf,8,this._capacity)}get type(){return this._Type.name}push(a){let s=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===s)return 0;let l=Math.min(this._availableWrite(s,o),a.length),d=Math.min(this._storageCapacity()-o,l),p=l-d;return this._copy(a,0,this.storage,o,d),this._copy(a,d,this.storage,0,p),Atomics.store(this.write_ptr,0,(o+l)%this._storageCapacity()),l}pop(a){let s=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===s)return 0;let l=!Number.isInteger(a),d=Math.min(this._availableRead(s,o),l?a.length:a);if(l){let p=Math.min(this._storageCapacity()-s,d),b=d-p;this._copy(this.storage,s,a,0,p),this._copy(this.storage,0,a,p,b)}return Atomics.store(this.read_ptr,0,(s+d)%this._storageCapacity()),d}get empty(){let a=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===a}get full(){let a=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==a}get capacity(){return this._capacity-1}get availableRead(){let a=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);return this._availableRead(a,s)}get availableWrite(){let a=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);return this._availableWrite(a,s)}_availableRead(a,s){return s>a?s-a:s+this._storageCapacity()-a}_availableWrite(a,s){let o=a-s-1;return s>=a&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(a,s,o,l,d){for(let p=0;p<d;p++)o[l+p]=a[s+p]}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(t);i.RingBuffer||(i.RingBuffer=n)}return n},Qt=Sa,Ma=t=>{let r=globalThis;class n{static DefaultArrayCapacity=2;static getStorageForEventCapacity(a,s,o,l=void 0){if(l===void 0?l=n.DefaultArrayCapacity:l=Math.max(l,n.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let d=s*l;return a.getStorageForCapacity(d,o)}constructor(a,s,o,l,d=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=s,d===void 0?d=n.DefaultArrayCapacity:d=Math.max(d,n.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new a(this._sab,l)}write(a){if(a.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(a)!=this._arrayLength&&(o=!1),o}read(a,s){if(a.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;s&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let l=!1;return this._rb.pop(a)===this._arrayLength&&(l=!0),l}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(t);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=n)}return n},Aa=Ma;var Pa=t=>{let r=globalThis;class n{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=n.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=n.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=n.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=n.WamEventBaseBytes+4;static getStorageForEventCapacity(a,s,o=void 0){o===void 0?o=n.DefaultExtraBytesPerEvent:o=Math.max(o,n.DefaultExtraBytesPerEvent);let l=(Math.max(n.WamAutomationEventBytes,n.WamTransportEventBytes,n.WamMidiEventBytes,n.WamBinaryEventBytes)+o)*s;return a.getStorageForCapacity(l,Uint8Array)}constructor(a,s,o,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((p,b)=>{let c=0;switch(p){case"wam-automation":c=n.WamAutomationEventBytes;break;case"wam-transport":c=n.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":c=n.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":c=n.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[p]=c,this._encodeEventType[p]=b,this._decodeEventType[b]=p}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=s,l===void 0?l=n.DefaultExtraBytesPerEvent:l=Math.max(l,n.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(n.WamAutomationEventBytes,n.WamTransportEventBytes,n.WamMidiEventBytes,n.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new a(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(a,s,o){let l=0;return this._eventBytesView.setUint32(l,a),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[s]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(o)?o:-1),l+=8,l}_encode(a){let s=0,{type:o,time:l}=a;switch(a.type){case"wam-automation":{if(!(a.data.id in this._encodeParameterId))break;let d=this._eventSizeBytes[o];s=this._writeHeader(d,o,l);let{data:p}=a,b=this._encodeParameterId[p.id],{value:c,normalized:w}=p;this._eventBytesView.setUint16(s,b),s+=2,this._eventBytesView.setFloat64(s,c),s+=8,this._eventBytesView.setUint8(s,w?1:0),s+=1}break;case"wam-transport":{let d=this._eventSizeBytes[o];s=this._writeHeader(d,o,l);let{data:p}=a,{currentBar:b,currentBarStarted:c,tempo:w,timeSigNumerator:y,timeSigDenominator:k,playing:E}=p;this._eventBytesView.setUint32(s,b),s+=4,this._eventBytesView.setFloat64(s,c),s+=8,this._eventBytesView.setFloat64(s,w),s+=8,this._eventBytesView.setUint8(s,y),s+=1,this._eventBytesView.setUint8(s,k),s+=1,this._eventBytesView.setUint8(s,E?1:0),s+=1}break;case"wam-mpe":case"wam-midi":{let d=this._eventSizeBytes[o];s=this._writeHeader(d,o,l);let{data:p}=a,{bytes:b}=p,c=0;for(;c<3;)this._eventBytesView.setUint8(s,b[c]),s+=1,c++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let d=null;if(a.type==="wam-info"){let{data:y}=a;d=new TextEncoder().encode(y.instanceId)}else{let{data:y}=a;d=y.bytes}let p=d.length,b=this._eventSizeBytes[o];s=this._writeHeader(b+p,o,l),this._eventBytesView.setUint32(s,p),s+=4;let c=s+p;c>this._eventBytesAvailable&&console.error(`Event requires ${c} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,s,p).set(d),s+=p}break;default:break}return new Uint8Array(this._eventBytes,0,s)}_decode(){let a=0,s=this._decodeEventType[this._eventBytesView.getUint8(a)];a+=1;let o=this._eventBytesView.getFloat64(a);switch(o===-1&&(o=void 0),a+=8,s){case"wam-automation":{let l=this._eventBytesView.getUint16(a);a+=2;let d=this._eventBytesView.getFloat64(a);a+=8;let p=!!this._eventBytesView.getUint8(a);if(a+=1,!(l in this._decodeParameterId))break;let b=this._decodeParameterId[l];return{type:s,time:o,data:{id:b,value:d,normalized:p}}}case"wam-transport":{let l=this._eventBytesView.getUint32(a);a+=4;let d=this._eventBytesView.getFloat64(a);a+=8;let p=this._eventBytesView.getFloat64(a);a+=8;let b=this._eventBytesView.getUint8(a);a+=1;let c=this._eventBytesView.getUint8(a);a+=1;let w=this._eventBytesView.getUint8(a)==1;return a+=1,{type:s,time:o,data:{currentBar:l,currentBarStarted:d,tempo:p,timeSigNumerator:b,timeSigDenominator:c,playing:w}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],d=0;for(;d<3;)l[d]=this._eventBytesView.getUint8(a),a+=1,d++;return{type:s,time:o,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(a);a+=4;let d=new Uint8Array(l);if(d.set(new Uint8Array(this._eventBytes,a,l)),a+=l,s==="wam-info"){let b={instanceId:new TextDecoder().decode(d)};return{type:s,time:o,data:b}}else return{type:s,time:o,data:{bytes:d}}}default:break}return!1}write(...a){let s=a.length,o=this._rb.availableWrite,l=0,d=0;for(;d<s;){let p=a[d],b=this._encode(p),c=b.byteLength,w=0;if(o>=c)c===0?l++:w=this._rb.push(b);else break;o-=w,d++}return d-l}read(){if(this._rb.empty)return[];let a=[],s=this._rb.availableRead,o=0;for(;s>0;){o=this._rb.pop(this._eventSizeArray),s-=o;let l=this._eventSizeView.getUint32(0),d=new Uint8Array(this._eventBytes,0,l-4);o=this._rb.pop(d),s-=o;let p=this._decode();p&&a.push(p)}return a}setParameterIds(a){this._encodeParameterId={},this._decodeParameterId={},a.forEach(s=>{let o=-1;s in this._parameterCodes?o=this._parameterCodes[s]:(o=this._generateParameterCode(),this._parameterCodes[s]=o),this._encodeParameterId[s]=o,this._decodeParameterId[o]=s})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(t);i.WamEventRingBuffer||(i.WamEventRingBuffer=n)}return n},Xt=Pa,Ca=(t,r,...n)=>{let i=`(${r.toString()})(${n.map(s=>JSON.stringify(s)).join(", ")});`,a=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return t.addModule(a)},We=Ca,Ra=t=>{let r=globalThis;class n{constructor(a){this.info=a,this._value=a.defaultValue}set value(a){this._value=a}get value(){return this._value}set normalizedValue(a){this.value=this.info.denormalize(a)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(t);i.WamParameter||(i.WamParameter=n)}return n},Ta=Ra,La=t=>{let r=globalThis,n=(d,p)=>p===0?d:d**1.5**-p,i=(d,p)=>p===0?d:d**1.5**p,a=(d,p,b,c=0)=>n(p===0&&b===1?d:(d-p)/(b-p)||0,c),s=(d,p,b,c=0)=>p===0&&b===1?i(d,c):i(d,c)*(b-p)+p,o=(d,p,b)=>d>=p&&d<=b;class l{constructor(p,b={}){let{type:c,label:w,defaultValue:y,minValue:k,maxValue:E,discreteStep:V,exponent:S,choices:x,units:M}=b;c===void 0&&(c="float"),w===void 0&&(w=""),y===void 0&&(y=0),x===void 0&&(x=[]),c==="boolean"||c==="choice"?(V=1,k=0,x.length?E=x.length-1:E=1):(k===void 0&&(k=0),E===void 0&&(E=1),V===void 0&&(V=0),S===void 0&&(S=0),M===void 0&&(M=""));let F=`Param config error | ${p}: `;if(k>=E)throw Error(F.concat("minValue must be less than maxValue"));if(!o(y,k,E))throw Error(F.concat("defaultValue out of range"));if(V%1||V<0)throw Error(F.concat("discreteStep must be a non-negative integer"));if(V>0&&(k%1||E%1||y%1))throw Error(F.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(c==="choice"&&!x.length)throw Error(F.concat("choice type parameter requires list of strings in choices"));this.id=p,this.label=w,this.type=c,this.defaultValue=y,this.minValue=k,this.maxValue=E,this.discreteStep=V,this.exponent=S,this.choices=x,this.units=M}normalize(p){return a(p,this.minValue,this.maxValue,this.exponent)}denormalize(p){return s(p,this.minValue,this.maxValue,this.exponent)}valueString(p){return this.choices?this.choices[p]:this.units!==""?`${p} ${this.units}`:`${p}`}}if(r.AudioWorkletProcessor){let d=r.webAudioModules.getModuleScope(t);d.WamParameterInfo||(d.WamParameterInfo=l)}return l},Fa=La,Ia=t=>{let r=globalThis,n=128,i="0_0";class a{static _tables;static _tableReferences;constructor(o,l,d=0){a._tables||(a._tables={nullTableKey:new Float32Array(0)},a._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(n),this._tableKey=i,this._table=a._tables[this._tableKey],this._skew=2;let{discreteStep:p}=o;this._discrete=!!p,this._N=this._discrete?0:l,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(d),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===i)return;let{id:l}=this.info,d=a._tableReferences[o];if(d){let p=d.indexOf(l);p!==-1&&d.splice(p,1),d.length===0&&(delete a._tables[o],delete a._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,o].join("_"),d=this._tableKey,{id:p}=this.info;if(l!==d){if(a._tables[l]){let b=a._tableReferences[l];b?b.push(p):a._tableReferences[l]=[p]}else{let b=Math.abs(o);b=Math.pow(3-b,b*(b+2));let c=b===1,w=this._N,y=new Float32Array(w+1);if(c)for(let k=0;k<=w;++k)y[k]=k/w;else for(let k=0;k<=w;++k)y[k]=(k/w)**b;a._tables[l]=y,a._tableReferences[l]=[p]}this._removeTableReference(d),this._skew=o,this._tableKey=l,this._table=a._tables[this._tableKey]}}setStartValue(o,l=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,l){if(this.done)return;let d=l-o,p=0,b=this._N-this._n;if(this._discrete||!b)p=d;else{if(b<d&&(p=Math.min(d-b,n),l-=p),l>o)if(this._inverted)for(let c=o;c<l;++c){let w=1-this._table[this._N-++this._n];this.values[c]=this._startValue+w*this._deltaValue}else for(let c=o;c<l;++c){let w=this._table[++this._n];this.values[c]=this._startValue+w*this._deltaValue}p>0&&(o=l,l+=p)}p>0&&(this.values.fill(this._endValue,o,l),this._filled+=p),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(t);s.WamParameterInterpolator||(s.WamParameterInterpolator=a)}return a},Va=Ia,Na=t=>{let r=globalThis,{AudioWorkletProcessor:n,webAudioModules:i}=r,a=r.webAudioModules.getModuleScope(t),{RingBuffer:s,WamEventRingBuffer:o,WamParameter:l,WamParameterInterpolator:d}=a;class p extends n{constructor(c){super();let{groupId:w,moduleId:y,instanceId:k,useSab:E}=c.processorOptions;if(!y)throw Error("must provide moduleId argument in processorOptions!");if(!k)throw Error("must provide instanceId argument in processorOptions!");this.groupId=w,this.moduleId=y,this.instanceId=k,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!E&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...c){let w=0;for(;w<c.length;)this._eventQueue.push({id:0,event:c[w]}),w++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...c){i.emitEvents(this,...c)}clearEvents(){this._eventQueue=[]}process(c,w,y){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let k=this._getProcessingSlices(),E=0;for(;E<k.length;){let{range:V,events:S}=k[E],[x,M]=V,F=0;for(;F<S.length;)this._processEvent(S[F]),F++;this._interpolateParameterValues(x,M),this._process(x,M,c,w,y),E++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(c=>{let w=this._parameterInfo[c];this._parameterState[c]=new l(this._parameterInfo[c]),this._parameterInterpolators[c]=new d(w,256)})}_configureSab(){let w=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(w),this._eventReader.setParameterIds(w)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:w}})}async _onMessage(c){if(c.data.request){let{id:w,request:y,content:k}=c.data,E={id:w,response:y},V=y.split("/"),S=V[0],x=V[1];if(E.content="error",S==="get")if(x==="parameterInfo"){let{parameterIds:M}=k;M.length||(M=Object.keys(this._parameterInfo));let F={},m=0;for(;m<M.length;){let g=M[m];F[g]=this._parameterInfo[g],m++}E.content=F}else if(x==="parameterValues"){let{normalized:M,parameterIds:F}=k;E.content=this._getParameterValues(M,F)}else x==="state"?E.content=this._getState():x==="compensationDelay"&&(E.content=this.getCompensationDelay());else if(S==="set"){if(x==="parameterValues"){let{parameterValues:M}=k;this._setParameterValues(M,!0),delete E.content}else if(x==="state"){let{state:M}=k;this._setState(M),delete E.content}}else if(S==="add"){if(x==="event"){let{event:M}=k;this._eventQueue.push({id:w,event:M}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(S==="remove"){if(x==="events"){let M=this._eventQueue.map(F=>F.id);this.clearEvents(),E.content=M}}else if(S==="connect"){if(x==="events"){let{wamInstanceId:M,output:F}=k;this._connectEvents(M,F),delete E.content}}else if(S==="disconnect"){if(x==="events"){let{wamInstanceId:M,output:F}=k;this._disconnectEvents(M,F),delete E.content}}else if(S==="initialize"){if(x==="processor")this._initialize(),this._initialized=!0,delete E.content;else if(x==="eventSab"){let{mainToAudioEventSab:M,audioToMainEventSab:F}=k;this._audioToMainEventSab=F,this._mainToAudioEventSab=M;let m=Object.keys(this._parameterInfo);this._eventWriter=new o(s,this._audioToMainEventSab,m),this._eventReader=new o(s,this._mainToAudioEventSab,m),this._eventSabReady=!0,delete E.content}}this.port.postMessage(E)}else c.data.destroy&&this.destroy()}_onTransport(c){console.error("_onTransport not implemented!")}_onMidi(c){console.error("_onMidi not implemented!")}_onSysex(c){console.error("_onMidi not implemented!")}_onMpe(c){console.error("_onMpe not implemented!")}_onOsc(c){console.error("_onOsc not implemented!")}_setState(c){c.parameterValues&&this._setParameterValues(c.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(c,w){let y={};(!w||!w.length)&&(w=Object.keys(this._parameterState));let k=0;for(;k<w.length;){let E=w[k],V=this._parameterState[E];y[E]={id:E,value:c?V.normalizedValue:V.value,normalized:c},k++}return y}_setParameterValues(c,w){let y=Object.keys(c),k=0;for(;k<y.length;)this._setParameterValue(c[y[k]],w),k++}_setParameterValue(c,w){let{id:y,value:k,normalized:E}=c,V=this._parameterState[y];if(!V)return;E?V.normalizedValue=k:V.value=k;let S=this._parameterInterpolators[y];w?S.setEndValue(V.value):S.setStartValue(V.value)}_interpolateParameterValues(c,w){let y=Object.keys(this._parameterInterpolators),k=0;for(;k<y.length;)this._parameterInterpolators[y[k]].process(c,w),k++}_connectEvents(c,w){i.connectEvents(this.groupId,this.instanceId,c,w)}_disconnectEvents(c,w){if(typeof c>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,c,w)}_getProcessingSlices(){let c="add/event",{currentTime:w,sampleRate:y}=r,k={};this._eventQueueRequiresSort&&(this._eventQueue.sort((M,F)=>M.event.time-F.event.time),this._eventQueueRequiresSort=!1);let E=0;for(;E<this._eventQueue.length;){let{id:M,event:F}=this._eventQueue[E],m=F.time-w,g=m>0?Math.round(m*y):0;if(g<this._samplesPerQuantum)k[g]?k[g].push(F):k[g]=[F],M?this.port.postMessage({id:M,response:c}):this._eventSabReady?this._eventWriter.write(F):this.port.postMessage({event:F}),this._eventQueue.shift(),E=-1;else break;E++}let V=[],S=Object.keys(k);S[0]!=="0"&&(S.unshift("0"),k[0]=[]);let x=S.length-1;for(E=0;E<S.length;){let M=S[E],F=parseInt(M),m=E<x?parseInt(S[E+1]):this._samplesPerQuantum;V.push({range:[F,m],events:k[M]}),E++}return V}_processEvent(c){switch(c.type){case"wam-automation":this._setParameterValue(c.data,!0);break;case"wam-transport":this._onTransport(c.data);break;case"wam-midi":this._onMidi(c.data);break;case"wam-sysex":this._onSysex(c.data);break;case"wam-mpe":this._onMpe(c.data);break;case"wam-osc":this._onOsc(c.data);break;default:break}}_process(c,w,y,k,E){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(a.WamProcessor||(a.WamProcessor=p)),p},Ba=Na,xt=Qt(),kt=Xt(),Zt=class extends AudioWorkletNode{static async addModules(t,r){let{audioWorklet:n}=t;await We(n,Qt,r),await We(n,Xt,r),await We(n,Aa,r),await We(n,Ta,r),await We(n,Fa,r),await We(n,Va,r),await We(n,Ba,r)}constructor(t,r){let{audioContext:n,groupId:i,moduleId:a,instanceId:s}=t;r.processorOptions={groupId:i,moduleId:a,instanceId:s,...r.processorOptions},super(n,a,r),this.module=t,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...t){let r="get/parameterInfo",n=this._generateMessageId();return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:r,content:{parameterIds:t}})})}async getParameterValues(t,...r){let n="get/parameterValues",i=this._generateMessageId();return new Promise(a=>{this._pendingResponses[i]=a,this.port.postMessage({id:i,request:n,content:{normalized:t,parameterIds:r}})})}async setParameterValues(t){let r="set/parameterValues",n=this._generateMessageId();return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:r,content:{parameterValues:t}})})}async getState(){let t="get/state",r=this._generateMessageId();return new Promise(n=>{this._pendingResponses[r]=n,this.port.postMessage({id:r,request:t})})}async setState(t){let r="set/state",n=this._generateMessageId();return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:r,content:{state:t}})})}async getCompensationDelay(){let t="get/compensationDelay",r=this._generateMessageId();return new Promise(n=>{this._pendingResponses[r]=n,this.port.postMessage({id:r,request:t})})}addEventListener(t,r,n){this._supportedEventTypes.has(t)&&super.addEventListener(t,r,n)}removeEventListener(t,r,n){this._supportedEventTypes.has(t)&&super.removeEventListener(t,r,n)}scheduleEvents(...t){let r=0,n=t.length;for(this._eventSabReady&&(r=this._eventWriter.write(...t));r<n;){let i=t[r],a="add/event",s=this._generateMessageId(),o=!1;new Promise((l,d)=>{this._pendingResponses[s]=l,this._pendingEvents[s]=()=>{o||d()},this.port.postMessage({id:s,request:a,content:{event:i}})}).then(l=>{o=!0,delete this._pendingEvents[s],this._onEvent(i)}).catch(l=>{delete this._pendingResponses[s]}),r++}}async clearEvents(){let t="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:t})}).then(i=>{i.forEach(a=>{this._pendingEvents[a](),delete this._pendingEvents[a]})})}connectEvents(t,r){let n="connect/events",i=this._generateMessageId();new Promise((a,s)=>{this._pendingResponses[i]=a,this.port.postMessage({id:i,request:n,content:{wamInstanceId:t,output:r}})})}disconnectEvents(t,r){let n="disconnect/events",i=this._generateMessageId();new Promise((a,s)=>{this._pendingResponses[i]=a,this.port.postMessage({id:i,request:n,content:{wamInstanceId:t,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let t="initialize/processor",r=this._generateMessageId();return new Promise(n=>{this._pendingResponses[r]=n,this.port.postMessage({id:r,request:t})})}_onMessage(t){let{data:r}=t,{response:n,event:i,eventSab:a}=r;if(n){let{id:s,content:o}=r,l=this._pendingResponses[s];l&&(delete this._pendingResponses[s],l(o))}else if(a){this._useSab=!0;let{eventCapacity:s,parameterIds:o}=a;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=kt.getStorageForEventCapacity(xt,s),this._audioToMainEventSab=kt.getStorageForEventCapacity(xt,s),this._eventWriter=new kt(xt,this._mainToAudioEventSab,o),this._eventReader=new kt(xt,this._audioToMainEventSab,o);let l="initialize/eventSab",d=this._generateMessageId();new Promise((p,b)=>{this._pendingResponses[d]=p,this.port.postMessage({id:d,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(p=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(c=>{this._onEvent(c)})},100)})}else i&&this._onEvent(i)}_onEvent(t){let{type:r}=t;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:t}))}};var pe=t=>Math.max(0,Math.min(1,t)),Se=(t,r,n)=>t<r?r:t>n?n:t;function Ye(t,r){if(typeof document>"u")return null;let n=document.getElementById(t);return n||(n=document.createElement("style"),n.id=t,n.textContent=r,(document.head||document.documentElement).appendChild(n)),n}function Ue(t,r){if(!Number.isFinite(r))return 0;let n=Number.isFinite(t.exponent)?Number(t.exponent):0,i=Number.isFinite(t.minValue)?Number(t.minValue):0,a=Number.isFinite(t.maxValue)?Number(t.maxValue):1,s=l=>n===0?l:Math.pow(l,Math.pow(1.5,-n));if(i===0&&a===1)return pe(s(r));let o=(r-i)/(a-i||1);return pe(s(Number.isFinite(o)?o:0))}function yt(t,r){let n=pe(r),i=Number.isFinite(t.exponent)?Number(t.exponent):0,a=Number.isFinite(t.minValue)?Number(t.minValue):0,s=Number.isFinite(t.maxValue)?Number(t.maxValue):1,o=b=>i===0?b:Math.pow(b,Math.pow(1.5,i)),l=a===0&&s===1?o(n):o(n)*(s-a)+a,d=Number.isFinite(t.discreteStep)&&Number(t.discreteStep)>0?Number(t.discreteStep):0,p=l;return d>0&&(p=a+Math.round((l-a)/d)*d),Se(p,a,s)}function ea(t,r){if(typeof t.format=="function")return t.format(r);if(t.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(t.choices)&&t.choices.length>0){let d=Number.isFinite(t.minValue)?Number(t.minValue):0;return t.choices[Math.round(r-d)]??String(Math.round(r))}let n=Number.isFinite(t.minValue)?Number(t.minValue):0,a=(Number.isFinite(t.maxValue)?Number(t.maxValue):1)-n,s=Math.abs(r),o=2;a>=500?o=0:a>=20||s>=100?o=1:a>=1?o=2:o=3;let l=r.toFixed(o);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),t.units?`${l} ${t.units}`:l}function ca(t,r,n){!t||typeof t.setParameterValues!="function"||!r||Promise.resolve(t.setParameterValues({[r]:{id:r,value:n,normalized:!1}})).catch(()=>{})}function At(t){let r=document.createElement("span");return r.textContent=t,r}var it=`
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
`,ta={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Ze="#FF8800",pa="#FFB259",St="#4ADE80";function Xe(t,r,n,i){let a=(i-90)*Math.PI/180;return{x:t+Math.cos(a)*n,y:r+Math.sin(a)*n}}function da(t,r,n,i,a){let s=Xe(t,r,n,i),o=Xe(t,r,n,a),l=Math.abs(a-i)>180?1:0;return`M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${n} ${n} 0 ${l} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function Da(t,r,n,i,a=0){let s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 100 100"),s.setAttribute("class","pp-wgk-knob-svg"),s.setAttribute("aria-hidden","true");let o=ta[t]||ta.obsidian,l=-135+pe(a)*270,d=Xe(50,50,39.6,l),p=Xe(50,50,45.2,l),b=[];for(let c=0;c<=12;c++){let w=-135+270*c/12,y=c%2===0,k=Xe(50,50,y?45.5:46.2,w),E=Xe(50,50,y?49:48.2,w);b.push(`<line x1="${k.x.toFixed(2)}" y1="${k.y.toFixed(2)}" x2="${E.x.toFixed(2)}" y2="${E.y.toFixed(2)}" stroke="rgba(210,218,224,${y?.7:.36})" stroke-width="${y?1.5:1}" stroke-linecap="round"/>`)}return s.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${i}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${o[0]}"/>
        <stop offset="46%" stop-color="${o[1]}"/>
        <stop offset="100%" stop-color="${o[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${i}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${i}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${Ze}"/>
        <stop offset="62%" stop-color="${pa}"/>
        <stop offset="100%" stop-color="${St}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${b.join("")}</g>
    <path d="${da(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${d.x.toFixed(2)}" y1="${d.y.toFixed(2)}" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}" stroke="${St}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${n}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${St}"/>
    </g>
  `,s}var Wa="riffbox-studio",Oa=3,Pt="kv",_t=null;function ua(){return _t||(_t=new Promise(t=>{if(typeof indexedDB>"u"){t(null);return}let r=!1,n=i=>{r||(r=!0,t(i))};try{let i=indexedDB.open(Wa,Oa);i.onupgradeneeded=()=>{let a=i.result;a.objectStoreNames.contains("kv")||a.createObjectStore("kv"),a.objectStoreNames.contains("covers")||a.createObjectStore("covers"),a.objectStoreNames.contains("audioBlobs")||a.createObjectStore("audioBlobs"),a.objectStoreNames.contains("downloadedWams")||a.createObjectStore("downloadedWams")},i.onsuccess=()=>n(i.result),i.onerror=()=>n(null),i.onblocked=()=>n(null),window.setTimeout(()=>n(null),3e3)}catch{n(null)}}),_t)}function zt(t){return`pluginUserPresets:${t}`}function ga(t){let r={};if(!t||typeof t!="object"||Array.isArray(t))return r;for(let[n,i]of Object.entries(t)){let a=Number(i);n&&Number.isFinite(a)&&(r[n]=a)}return r}function ma(t){if(!Array.isArray(t))return[];let r=[],n=new Set;for(let i=0;i<t.length;i++){let a=t[i];if(!a||typeof a!="object")continue;let s=a,o=typeof s.name=="string"?s.name.trim().slice(0,32):"";if(!o)continue;let l=typeof s.id=="string"&&s.id?s.id:`p${i}`,d=l,p=1;for(;n.has(d);)p+=1,d=`${l}-${p}`;n.add(d);let b=Number.isFinite(Number(s.createdAt))?Number(s.createdAt):Date.now();r.push({id:d,name:o,createdAt:b,values:ga(s.values)})}return r}function fa(t){return`riffbox:${zt(t)}`}function Bt(t){try{let r=window.localStorage.getItem(fa(t));return r?ma(JSON.parse(r)):[]}catch{return[]}}function Et(t,r){try{return window.localStorage.setItem(fa(t),JSON.stringify(r)),!0}catch{return!1}}async function $a(t){let r=await ua();return r?new Promise(n=>{try{let i=r.transaction(Pt,"readonly").objectStore(Pt).get(zt(t));i.onsuccess=()=>n(ma(i.result)),i.onerror=()=>n(Bt(t))}catch{n(Bt(t))}}):Bt(t)}async function za(t,r){let n=await ua();return n?new Promise(i=>{try{let a=n.transaction(Pt,"readwrite");a.objectStore(Pt).put(JSON.parse(JSON.stringify(r)),zt(t)),a.oncomplete=()=>i(!0),a.onerror=()=>i(Et(t,r)),a.onabort=()=>i(Et(t,r))}catch{i(Et(t,r))}}):Et(t,r)}var aa=new WeakMap,st=null,ra=0;function Ua(t){if(!t||typeof t!="object"&&typeof t!="function")return null;let r=st;return r&&!r.node?(r.node=t,aa.set(t,r),st=null,r):aa.get(t)??null}function ha(t,r){if(!t)return;let n=Ua(t);n&&n.addControl(r)}function Ha(t){let r=[],n=new Set;for(let i of t??[]){if(!i||typeof i.name!="string")continue;let a=i.name.trim().slice(0,40)||"Preset",s=a.toLowerCase();n.has(s)||(n.add(s),r.push({name:a,values:ga(i.values)}))}return!n.has("init")&&!n.has("default")&&r.unshift({name:"Init",values:{}}),r}function Ga(t,r,n){let i=(n.presetId||n.title||"plugin").trim()||"plugin";t.dataset.ppPluginId=i;let a=Ha(n.presets),s=[],o=[],l="__custom",d=!1,p=!1,b="",c=document.createElement("div");c.className="pp-wgk-presetbar",c.setAttribute("role","group"),c.setAttribute("aria-label","Plugin presets");let w=document.createElement("button");w.type="button",w.className="pp-wgk-preset-arrow pp-wgk-preset-prev",w.textContent="\u25C0",w.title="Previous preset",w.setAttribute("aria-label","Previous preset");let y=document.createElement("button");y.type="button",y.className="pp-wgk-preset-arrow pp-wgk-preset-next",y.textContent="\u25B6",y.title="Next preset",y.setAttribute("aria-label","Next preset");let k=document.createElement("span");k.className="pp-wgk-preset-pick";let E=document.createElement("select");E.className="pp-wgk-preset-select",E.setAttribute("aria-label","Preset"),E.title="Choose a factory or user preset",k.appendChild(E);let V=document.createElement("button");V.type="button",V.className="pp-wgk-preset-save",V.textContent="+ Save",V.title="Save the current knob positions as a custom preset",V.setAttribute("aria-label","Save current settings as a custom preset"),c.append(w,k,y,V);let S=document.createElement("form");S.className="pp-wgk-preset-form",S.hidden=!0;let x=document.createElement("input");x.type="text",x.className="pp-wgk-preset-input",x.maxLength=32,x.placeholder="Preset name",x.setAttribute("aria-label","New preset name"),x.autocomplete="off",x.spellcheck=!1;let M=document.createElement("button");M.type="submit",M.className="pp-wgk-preset-confirm",M.textContent="Save";let F=document.createElement("button");F.type="button",F.className="pp-wgk-preset-cancel",F.textContent="Cancel",S.append(x,M,F),r.append(c,S);let m=()=>[...a.map((L,T)=>({key:`f:${T}`,kind:"factory",name:L.name,values:L.values})),...s.map(L=>({key:`u:${L.id}`,kind:"user",name:L.name,values:L.values}))],g=()=>{let L=new Set,T=[];for(let B of o)L.has(B.paramId)||(L.add(B.paramId),T.push(B));return T},v=()=>{let L={};for(let T of g()){let B=T.getValue();Number.isFinite(B)&&(L[T.paramId]=B)}return L},_=(L,T)=>Object.prototype.hasOwnProperty.call(L,T.paramId)&&Number.isFinite(L[T.paramId])?L[T.paramId]:T.defaultValue,C=L=>{let T=g();if(T.length===0)return!1;for(let B of T){let Q=B.getValue(),ee=_(L.values,B);if(!Number.isFinite(Q)||Math.abs(Q-ee)>Math.max(1e-4,Math.abs(ee)*5e-4))return!1}return!0},R=()=>{let L=JSON.stringify([a.map(T=>T.name),s.map(T=>[T.id,T.name])]);if(L!==b){b=L,E.innerHTML="";let T=document.createElement("option");T.value="__custom",T.textContent="Custom",T.disabled=!0,E.appendChild(T);let B=document.createElement("optgroup");B.label="Factory Presets",a.forEach((ee,fe)=>{let ae=document.createElement("option");ae.value=`f:${fe}`,ae.textContent=ee.name,B.appendChild(ae)}),E.appendChild(B);let Q=document.createElement("optgroup");if(Q.label="User Saved Presets",s.length===0){let ee=document.createElement("option");ee.value="__none",ee.textContent="No saved presets yet",ee.disabled=!0,Q.appendChild(ee)}else s.forEach(ee=>{let fe=document.createElement("option");fe.value=`u:${ee.id}`,fe.textContent=ee.name,Q.appendChild(fe)});E.appendChild(Q)}E.value=l,E.value!==l&&(E.value="__custom")},D=()=>{if(p||d)return;let T=m().find(B=>C(B));l=T?T.key:"__custom",R()},A=(L,T,B)=>{try{t.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:L,presetKind:T,values:{...B}}}))}catch{}},N=L=>{p=!0;try{let T=new Map;for(let B of g())T.set(B.paramId,_(L.values,B));for(let B of o){let Q=T.get(B.paramId);if(Q!==void 0)try{B.apply(Q)}catch{}}}finally{p=!1}l=L.key,R(),A(L.name,L.kind,v())},U=L=>{let T=m();if(T.length===0)return;let B=T.findIndex(fe=>fe.key===l),Q=B<0?L>0?0:T.length-1:(B+L+T.length)%T.length;N(T[Q]);let ee=E.value;E.value=ee};w.addEventListener("click",()=>U(-1)),y.addEventListener("click",()=>U(1)),E.addEventListener("change",()=>{let L=m().find(T=>T.key===E.value);L?N(L):R()});let I="",de=()=>{let L=m().find(B=>B.key===l),T=`My Preset ${s.length+1}`;L&&L.name.toLowerCase()!=="init"&&(T=`${L.name} Custom`),s.some(B=>B.name.toLowerCase()===T.toLowerCase())&&(T=`My Preset ${s.length+1}`),I=T,x.value=T,S.hidden=!1,window.setTimeout(()=>{try{x.focus({preventScroll:!0}),x.select()}catch{}},0)},xe=()=>{S.hidden=!0},K=(L,T)=>{V.textContent=L,V.dataset.state=T?"saved":"error",window.setTimeout(()=>{d||(V.textContent="+ Save",delete V.dataset.state)},1300)},we=async()=>{let L=x.value.trim().slice(0,32)||I||`My Preset ${s.length+1}`,T=v(),B=s.find(fe=>fe.name.toLowerCase()===L.toLowerCase()),Q="";if(B)B.values=T,B.createdAt=Date.now(),Q=`u:${B.id}`;else{ra+=1;let fe=`p${Date.now().toString(36)}${ra.toString(36)}`;s.push({id:fe,name:L,values:T,createdAt:Date.now()}),Q=`u:${fe}`}let ee=await za(i,s);d||(xe(),l=Q,R(),K(ee?"Saved":"Save failed",ee),A(L,"user",T))};V.addEventListener("click",()=>{if(!S.hidden){xe();return}de()}),F.addEventListener("click",()=>{xe();try{V.focus({preventScroll:!0})}catch{}}),x.addEventListener("keydown",L=>{L.key==="Escape"&&(L.preventDefault(),xe())}),S.addEventListener("submit",L=>{L.preventDefault(),we()});let me=()=>{window.setTimeout(D,0)};t.addEventListener("pointerup",me),t.addEventListener("keyup",me),t.addEventListener("wheel",()=>window.setTimeout(D,30),{passive:!0});let ke={node:null,element:c,addControl:L=>{o.push(L)}};return st=ke,R(),(async()=>{let L=await $a(i);if(d)return;s=L;let T=m();l.startsWith("u:")&&!T.some(B=>B.key===l)&&(l="__custom"),R(),D()})(),{element:c,destroy:()=>{d=!0,st===ke&&(st=null),t.removeEventListener("pointerup",me),t.removeEventListener("keyup",me)}}}function ba(t){Ye("pp-wgk-base",it);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${t.variant||"obsidian"}${t.borderless?" pp-wgk--borderless":""}`,t.accent&&r.style.setProperty("--wgk-accent",t.accent),t.screws!==!1&&!t.borderless)for(let b of["tl","tr","bl","br"]){let c=document.createElement("span");c.className=`pp-wgk-screw pp-wgk-screw--${b}`,r.appendChild(c)}let n=document.createElement("div");n.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",t.title){let b=document.createElement("span");b.className="pp-wgk-kicker",b.textContent=t.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(b)}let a=document.createElement("span");a.className="pp-wgk-title";let s=document.createElement("span");s.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=t.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",a.append(s,o),i.appendChild(a),n.appendChild(i),t.subtitle){let b=At(t.subtitle);b.className="pp-wgk-subtitle",n.appendChild(b)}let l=Ga(r,n,t);r.appendChild(n);let d=null;t.tagline&&(d=document.createElement("div"),d.className="pp-wgk-tagline",d.textContent=t.tagline,r.appendChild(d));let p=document.createElement("div");return p.className="pp-wgk-body",r.appendChild(p),{root:r,body:p,header:n,titleEl:a,taglineEl:d,presetBar:l.element}}function Ve(t=2,r={}){Ye("pp-wgk-base",it);let n=document.createElement("div");return n.className="pp-wgk-grid",n.style.setProperty("--wgk-cols",String(t)),r.gap&&n.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(n.dataset.narrow="true",n.style.setProperty("--wgk-narrow",String(r.narrowCols))),n}function lt(t){Ye("pp-wgk-base",it);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=t,r}var Dt=0;function qa(t,r,n){t.dataset.paramId=r,t.addEventListener("pp-wgk-host-set",i=>{let a=i.detail?.value;typeof a=="number"&&Number.isFinite(a)&&n(a)})}function ja(t,r,n){try{t.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:n}}))}catch{}}function wa(t,r,n,i={}){Ye("pp-wgk-base",it),Dt+=1;let a={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Dt}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};i.label&&(a.label=i.label),i.format&&(a.format=i.format);let s=i.accent||Ze,o=i.size||70,l=i.cap||"obsidian",d=i.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":pa),p=a.label||a.id,b=document.createElement("div");if(b.className="pp-wgk-knob",b.style.setProperty("--wgk-knob-size",`${o}px`),b.style.setProperty("--wgk-accent",s),i.showLabel!==!1){let A=At(p.toUpperCase());A.className="pp-wgk-knob-label",A.title=p,b.appendChild(A)}let c=document.createElement("div");c.className="pp-wgk-knob-stage",c.tabIndex=0,c.setAttribute("role","slider"),c.setAttribute("aria-label",p);let w=Ue(a,Number.isFinite(Number(a.defaultValue))?Number(a.defaultValue):0),y=Da(l,s,d,Dt,w);c.appendChild(y),b.appendChild(c);let k=null;i.showValue!==!1&&(k=At(""),k.className="pp-wgk-knob-value",b.appendChild(k));let E=y.querySelector(".pp-wgk-knob-arc"),V=y.querySelector(".pp-wgk-knob-arc-glow"),S=y.querySelector(".pp-wgk-knob-pointer"),x=document.createElement("span");x.className="pp-wgk-knob-aura",x.setAttribute("aria-hidden","true"),c.insertBefore(x,y),t&&er(t,b,c,V,E,s);let M=Number(a.minValue),F=Number(a.maxValue),m=Number(a.defaultValue),g=yt(a,Ue(a,Number.isFinite(n)?n:m)),v=()=>{let A=Ue(a,g),N=-135+A*270;if(E&&V)if(A>.004){let U=da(50,50,41.5,-135,N);E.setAttribute("d",U),V.setAttribute("d",U),E.style.opacity="1",V.style.opacity="0.7"}else E.setAttribute("d",""),V.setAttribute("d","");S&&S.setAttribute("transform",`rotate(${N.toFixed(2)} 50 50)`),k&&(k.textContent=ea(a,g)),c.setAttribute("aria-valuemin",String(M)),c.setAttribute("aria-valuemax",String(F)),c.setAttribute("aria-valuenow",String(g)),c.setAttribute("aria-valuetext",ea(a,g))},_=(A,N=!1)=>{if(!Number.isFinite(A))return;let U=yt(a,Ue(a,A));if(!N&&Math.abs(U-g)<1e-12){v();return}g=U,v(),N&&(i.onInput?i.onInput(g):ca(t,a.id,g),ja(b,a.id,g))},C=(A,N=!1)=>_(yt(a,pe(A)),N),R=null;c.addEventListener("pointerdown",A=>{if(!(A.button!==void 0&&A.button!==0)){R={pointerId:A.pointerId,startY:A.clientY,startNorm:Ue(a,g)};try{c.setPointerCapture(A.pointerId)}catch{}c.style.cursor="grabbing",c.focus({preventScroll:!0}),A.preventDefault()}}),c.addEventListener("pointermove",A=>{if(!R||R.pointerId!==A.pointerId)return;let N=A.shiftKey?480:150;C(R.startNorm+(R.startY-A.clientY)/N,!0)});let D=A=>{!R||A&&R.pointerId!==A.pointerId||(R=null,c.style.cursor="ns-resize")};return c.addEventListener("pointerup",D),c.addEventListener("pointercancel",D),c.addEventListener("lostpointercapture",D),c.addEventListener("wheel",A=>{A.preventDefault();let N=Ue(a,g),U=(A.deltaY<0?1:-1)*(A.shiftKey?.008:.025);C(N+U,!0)},{passive:!1}),c.addEventListener("dblclick",()=>_(m,!0)),c.addEventListener("keydown",A=>{let N=Ue(a,g);if(A.key==="ArrowUp"||A.key==="ArrowRight")N+=A.shiftKey?.1:.02;else if(A.key==="ArrowDown"||A.key==="ArrowLeft")N-=A.shiftKey?.1:.02;else if(A.key==="PageUp")N+=.1;else if(A.key==="PageDown")N-=.1;else if(A.key==="Home")N=0;else if(A.key==="End")N=1;else return;A.preventDefault(),C(N,!0)}),t&&ha(t,{paramId:a.id,getValue:()=>g,apply:A=>_(A,!0),defaultValue:m}),qa(b,a.id,A=>_(A,!1)),v(),{el:b,info:a,getValue:()=>g,setValue:_,setFromCode:A=>{Number.isFinite(A)&&(g=yt(a,Ue(a,A)),v())}}}function Ct(t,r,n={}){Ye("pp-wgk-base",it);let i=n.accent||Ze,a=document.createElement("div");a.className=`pp-wgk-btns pp-wgk-btns--${n.variant||"segment"}`,a.style.setProperty("--wgk-accent",i);let s=Math.max(1,n.columns||t.length||1);a.style.setProperty("--wgk-btn-cols",String(s)),n.ariaLabel&&a.setAttribute("role","group"),n.ariaLabel&&a.setAttribute("aria-label",n.ariaLabel);let o=[],l=Se(Math.round(r),0,Math.max(0,t.length-1)),d=Se(Math.round(n.defaultIndex??r),0,Math.max(0,t.length-1)),p=()=>{o.forEach((c,w)=>{let y=w===l;c.setAttribute("aria-pressed",String(y)),c.style.borderColor=y?i:"",c.style.background=y?n.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",c.style.color=y?n.variant==="push"?"":"#ffffff":"",c.style.boxShadow=y&&n.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};t.forEach((c,w)=>{let y=document.createElement("button");y.type="button",y.className="pp-wgk-btn",y.title=c,y.setAttribute("aria-label",c);let k=At(c);k.style.display="block",k.style.overflow="hidden",k.style.textOverflow="ellipsis",k.style.whiteSpace="nowrap",y.appendChild(k),y.addEventListener("click",()=>{l!==w&&(l=w,p(),n.onChange&&n.onChange(l))}),o.push(y),a.appendChild(y)});let b=(c,w=!1)=>{let y=Se(Math.round(c),0,Math.max(0,t.length-1));if(y===l){p();return}l=y,p(),w&&n.onChange&&n.onChange(l)};if(n.node&&n.paramId){let c=n.paramId;ha(n.node,{paramId:c,getValue:()=>l,apply:w=>{let y=Se(Math.round(w),0,Math.max(0,t.length-1));b(y,!0),ca(n.node,c,y)},defaultValue:d})}return p(),{el:a,getIndex:()=>l,setIndex:b}}var Ke=32,Re=64,na=new WeakMap;function Ka(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function sa(t,r=0,n=1){let i=Number(t);return Number.isFinite(i)?Se(i,r,n):r}function oa(t){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(Ke),wave:new Float32Array(Re),active:!1,analyser:null,time:0};return{node:t,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Ya(t){if(t.triedAnalyser)return;t.triedAnalyser=!0;let r=t.node,n=null;try{if(r&&typeof r.getAnalyser=="function"){let i=r.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(n=i)}}catch{}if(!n)try{let i=r&&r.context;if(i&&typeof i.createAnalyser=="function"&&typeof r.connect=="function"){let a=i.createAnalyser();a.fftSize=512,a.smoothingTimeConstant=.78,a.minDecibels=-92,a.maxDecibels=-8,r.connect(a),n=a}}catch{n=null}if(n){t.analyser=n;try{t.freq=new Uint8Array(n.frequencyBinCount),t.timeBytes=new Uint8Array(n.fftSize),t.timeFloat=new Float32Array(n.fftSize)}catch{t.analyser=null}}}function Ja(t,r){if(r-t.meterAt<30)return;t.meterAt=r;let n=t.node,i=null;try{n&&typeof n.getMeterState=="function"&&(i=n.getMeterState())}catch{i=null}if(!i||typeof i!="object"){t.meterLevel=0,t.meterPeak=0;return}let a=0,s=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let d of o){let p=Number(i[d]);Number.isFinite(p)&&p>=0&&(a=Math.max(a,Math.min(1.5,p)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let d of l){let p=Number(i[d]);Number.isFinite(p)&&p>=0&&(s=Math.max(s,Math.min(1.5,p)))}s===0&&a>0&&(s=Math.min(1,a*.85)),t.meterLevel=sa(a),t.meterPeak=sa(s)}function Qa(t,r){let n=t.state;if(t.lastSample>0&&r-t.lastSample<5)return n;let i=t.lastSample>0?Se((r-t.lastSample)/1e3,.004,.05):.016;t.lastSample=r,Ya(t),Ja(t,r);let a=0,s=0,o=0,l=0,d=0,p=t.analyser;if(p)try{if(t.timeFloat){p.getFloatTimeDomainData(t.timeFloat);let S=t.timeFloat,x=0,M=0;for(let m=0;m<S.length;m++){let g=S[m];x+=g*g;let v=g<0?-g:g;v>M&&(M=v)}a=Math.sqrt(x/Math.max(1,S.length)),s=M;let F=Math.max(1,Math.floor(S.length/Re));for(let m=0;m<Re;m++)n.wave[m]=Se(S[Math.min(S.length-1,m*F)]||0,-1,1)}else if(t.timeBytes){p.getByteTimeDomainData(t.timeBytes);let S=t.timeBytes,x=0,M=0;for(let m=0;m<S.length;m++){let g=(S[m]-128)/128;x+=g*g;let v=g<0?-g:g;v>M&&(M=v)}a=Math.sqrt(x/Math.max(1,S.length)),s=M;let F=Math.max(1,Math.floor(S.length/Re));for(let m=0;m<Re;m++)n.wave[m]=Se(((S[Math.min(S.length-1,m*F)]||128)-128)/128,-1,1)}if(t.freq){p.getByteFrequencyData(t.freq);let S=t.freq.length,x=Math.max(2,Math.floor(S*.06)),M=Math.max(x+1,Math.floor(S*.28)),F=Math.max(M+1,Math.floor(S*.82)),m=(g,v)=>{let _=0,C=Math.min(S,v);for(let R=g;R<C;R++)_+=t.freq[R];return C>g?_/(C-g)/255:0};o=m(1,x),l=m(x,M),d=m(M,F);for(let g=0;g<Ke;g++){let v=g/Ke,_=(g+1)/Ke,C=Math.max(1,Math.floor(1+Math.pow(v,1.8)*(S-2))),R=Math.max(C+1,Math.floor(1+Math.pow(_,1.8)*(S-2))),D=0;for(let A=C;A<Math.min(S,R);A++)D=Math.max(D,t.freq[A]);n.spectrum[g]=Math.pow(D/255,.82)}}}catch{}let b=pe(Math.max(a*2.8,t.meterLevel));s=pe(Math.max(s*1.35,t.meterPeak,b*.82));let c=b>.014||s>.03;if(!p)for(let S=0;S<Ke;S++){let x=c?s*Math.pow(1-S/Ke,.8)*(.55+.45*Math.sin(r*.004+S*.7)):0;n.spectrum[S]+=(Math.max(0,x)-n.spectrum[S])*.25}let w=Se(i*28,.05,.7),y=Se(i*6.5,.02,.25);n.level+=(b-n.level)*(b>n.level?w:y),n.rms=a,n.peak=Math.max(s,n.peak*Math.exp(-i*5.2)),n.bass+=(pe(o*1.25)-n.bass)*(o>n.bass?.45:.16),n.mid+=(pe(l*1.2)-n.mid)*(l>n.mid?.45:.16),n.high+=(pe(d*1.35)-n.high)*(d>n.high?.45:.16),n.active=c,n.time=r/1e3,t.slowLevel+=(b-t.slowLevel)*(b>t.slowLevel?.12:.045);let k=Math.max(0,s-t.prevPeak);t.prevPeak+=(s-t.prevPeak)*(s>t.prevPeak?.5:.06);let E=pe(Math.max(k*2.2,(s-t.slowLevel*.55)*1.15));n.transient=E,E>.22&&r-t.lastKick>90&&(t.lastKick=r,t.kick=Math.max(t.kick,Math.min(1,E*1.15)),t.springVel+=E*6.5),t.kick*=Math.exp(-i*4.8);let V=c?n.level*.55+n.peak*.65:0;return t.springVel+=(V-t.spring)*170*i,t.springVel*=Math.exp(-11*i),t.spring+=t.springVel*i,t.spring<0?(t.spring=0,t.springVel=0):t.spring>1.8&&(t.spring=1.8),n.spring=t.spring,n.kick=pe(Math.max(t.kick,t.spring*.55)),n}function Xa(t){if(!t||typeof t!="object"&&typeof t!="function"){let n=oa(t);return n.triedAnalyser=!0,n}let r=na.get(t);return r||(r=oa(t),na.set(t,r)),r}function ia(t){let r=Xa(t);return Qa(r,Ka())}var nt=[],Za=new WeakMap,la=new WeakMap,Ot=new WeakMap,ot=0,Mt=0;function er(t,r,n,i,a,s){nt.push({node:t,el:r,stage:n,glowEl:i,arcEl:a,accent:s,deadFrames:0}),sr()}function tr(t){let r=(t||Ze).trim(),n=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(n){let a=n[1];return a.length===3?[parseInt(a[0]+a[0],16),parseInt(a[1]+a[1],16),parseInt(a[2]+a[2],16)]:[parseInt(a.slice(0,2),16),parseInt(a.slice(2,4),16),parseInt(a.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Wt(t,r){let[n,i,a]=tr(t);return`rgba(${n},${i},${a},${pe(r).toFixed(3)})`}function ar(t,r){if(!t||la.has(t)||t.dataset.ppReactive==="1"||t.classList.contains("pp-wgk-reactive-trail"))return;let n=t.parentNode;if(!n)return;t.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",n.insertBefore(i,t),i.appendChild(t);let a=document.createElement("canvas");a.className="pp-wgk-reactive-trail",a.setAttribute("aria-hidden","true"),a.width=Math.max(1,t.width||480),a.height=Math.max(1,t.height||200),i.appendChild(a);let s={canvas:t,overlay:a,ctx:a.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(Re),new Float32Array(Re),new Float32Array(Re)],deadFrames:0};r.overlayList.push(s),la.set(t,s)}function rr(t,r,n,i){let a=Ot.get(t);return a?a.node=r:(a={node:r,accent:n,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Ot.set(t,a),t.classList.add("pp-wgk--reactive")),(i-a.lastScan>350||a.childCount!==t.childElementCount)&&(a.lastScan=i,a.childCount=t.childElementCount,t.querySelectorAll("canvas").forEach(s=>ar(s,a)),a.meterList=Array.from(t.querySelectorAll(".pp-wgk-ledmeter"))),a.overlayList=a.overlayList.filter(s=>s.canvas.isConnected&&s.overlay.isConnected),a}function nr(t,r,n){let i=t.canvas,a=t.overlay,s=t.ctx;if(!s||!a.isConnected)return;(a.width!==i.width||a.height!==i.height)&&(a.width=Math.max(1,i.width||480),a.height=Math.max(1,i.height||200));let o=a.width,l=a.height;s.clearRect(0,0,o,l);let d=n/1e3,p=r.level,b=r.peak,c=Math.min(1.4,r.spring),w=pe(p*.62+c*.48+b*.18),y=Ze;t.trails.pop();let k=new Float32Array(Re);for(let m=0;m<Re;m++){let g=r.wave[m]||0,v=Math.sin(d*2.2+m*.36)*.14+Math.sin(d*3.7+m*.91)*.05;k[m]=g*(.35+b*.9+c*.35)+v*(r.active?.25:.55)}t.trails.unshift(k),t.trails.length>3&&(t.trails.length=3),s.save(),s.globalCompositeOperation="lighter";let E=l*.58,V=l*(.04+Math.min(.14,w*.1+b*.055));for(let m=t.trails.length-1;m>=0;m--){let g=t.trails[m],v=(.1+w*.32)*(1-m*.3);s.beginPath();for(let _=0;_<Re;_++){let C=_/(Re-1)*o,R=E+g[_]*V;_===0?s.moveTo(C,R):s.lineTo(C,R)}s.strokeStyle=Wt(y,v),s.lineWidth=Math.max(.7,(.8+w*1.35)*(1-m*.2)*(o/480)),s.lineJoin="round",s.shadowColor=y,s.shadowBlur=4+b*8+c*5,s.stroke()}let S=Ke,x=Math.max(1,o*.0035),M=Math.max(1.2,(o-x*(S-1))/S-x),F=l*(.06+Math.min(.2,w*.15+c*.06));for(let m=0;m<S;m++){let g=r.spectrum[m]||0;!r.active&&g<.01&&(g=.05+.05*Math.max(0,Math.sin(d*2.4+m*.55)));let v=Math.pow(pe(g),.85)*(.35+w*.75),_=Math.max(1,v*F),C=m*(M+x),R=s.createLinearGradient(0,l,0,l-_);R.addColorStop(0,Wt(Ze,.08+w*.18)),R.addColorStop(.65,Wt(St,.2+w*.3)),R.addColorStop(1,`rgba(74,222,128,${(.16+w*.42).toFixed(3)})`),s.fillStyle=R,s.shadowColor=y,s.shadowBlur=2+b*5,s.fillRect(C,l-_,M,_)}s.restore()}function $t(t){ot=0;let r=!1;for(let n=nt.length-1;n>=0;n--){let i=nt[n];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&nt.splice(n,1);continue}i.deadFrames=0,r=!0;let a=i.el.closest(".pp-wgk");a&&rr(a,i.node,i.accent,t);let s=ia(i.node),o=pe(s.level*.52+s.peak*.42+s.kick*.55),l=Se(s.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),i.stage.style.setProperty("--wgk-spring",l.toFixed(3)),i.stage.classList.toggle("is-hot",o>.3||s.kick>.25),i.glowEl&&(i.glowEl.style.opacity=Se(.28+s.level*.32+l*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${i.accent})`:"")}nt.forEach(n=>{if(!n.el.isConnected)return;let i=n.el.closest(".pp-wgk");if(!i)return;let a=Ot.get(i);if(!a)return;let s=ia(a.node);i.style.setProperty("--wgk-level",s.level.toFixed(3)),i.style.setProperty("--wgk-peak",s.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",s.active);for(let o of a.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(r=!0,nr(o,s,t));for(let o of a.meterList){if(!o.isConnected)continue;let l=Za.get(o);if(!l)continue;let d=Number(o.dataset.ppSet||"0");t-d>160&&l.set(s.level,Math.max(s.peak,s.kick)),o.style.setProperty("--wgk-pulse",pe(s.level*.5+s.kick*.7).toFixed(3))}}),r?(Mt=0,ot=requestAnimationFrame($t)):(Mt+=1,Mt<40&&(ot=requestAnimationFrame($t)))}function sr(){typeof requestAnimationFrame=="function"&&(ot||(Mt=0,ot=requestAnimationFrame($t)))}var va={identifier:"com.riffbox.wam.vital-spectral",name:"PocketProd VitalSpectral",vendor:"PocketProd.",description:"Dual wavetable polyphonic synth with spectral harmonic warp modes (Harmonic Stretch, Smear, Formant Scale, Phase Disperse), unison spread, dual filters and modulation routing.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["instrument","synth","wavetable","spectral","vital","polyphonic"],isInstrument:!0,website:"",hasAudioInput:!1,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!0,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},or=t=>{let r=globalThis,n=r.webAudioModules.getModuleScope(t),{WamProcessor:i,WamParameterInfo:a}=n,s=Math.PI*2,o=(m,g,v)=>m<g?g:m>v?v:m,l=10,d=5,p=512,b=20,c=["Off","Harmonic Stretch","Smear","Formant Scale","Phase Disperse"],w=[4,2,1,.5,.25,1/3,1/6],y=(m,g)=>{let v=m%2===1,_=1/m,C=v?1/m:0,R=v?1/(m*m):0,D=m===1?1:0;return g<.333?_+(C-_)*(g/.333):g<.666?C+(R-C)*((g-.333)/.333):R+(D-R)*((g-.666)/.334)},k=(m,g)=>{let v=Math.sin(m*127.1+g*311.7)*43758.5453;return v-Math.floor(v)},E=(m,g,v,_)=>{let C=new Float32Array(p),R=Math.pow(2,g*1.8),D=g*3.5,A=0;for(let U=0;U<p;U++){let I=U/p,de=0;for(let K=1;K<=b;K++){let we=y(K,v),me=K,ke=0;if(m===1)me=Math.pow(K,1+g*.85),we=we/Math.pow(K,.35);else if(m===2)me=K+(k(K,_)-.5)*D,K>1&&(we*=1+(k(K+7,_)-.5)*g*.9),ke=k(K+3,_)*g*s;else if(m===3){let ve=4*R,L=11*R,T=Math.exp(-((K-ve)*(K-ve))/6),B=Math.exp(-((K-L)*(K-L))/12)*.7;we*=.3+1.75*T+1.15*B}else m===4&&(ke=K*K*g*.075+k(K,_)*g*.8);de+=we*Math.sin(s*me*I+ke)}C[U]=de;let xe=Math.abs(de);xe>A&&(A=xe)}let N=A>1e-4?.92/A:1;for(let U=0;U<p;U++)C[U]*=N;return C},V=(m,g)=>{let _=(g-Math.floor(g))*p,C=_|0,R=_-C,D=m[C%p],A=m[(C+1)%p];return D+(A-D)*R},S=(m,g,v,_,C,R,D)=>m.stage===0?0:(m.stage===1?(m.level+=1/Math.max(.002,g)/R,m.level>=1&&(m.level=1,m.stage=2)):m.stage===2?m.level+=(_-m.level)*Math.min(1,1/Math.max(.002,v)/R):m.stage===3?m.level+=(_-m.level)*.01:(m.level-=m.level/Math.max(.004,C)/R,m.level<=3e-4&&(m.level=0,m.stage=0)),m.level),x=(m,g,v,_,C,R)=>new a(m,Object.assign({type:"float",label:g,defaultValue:v,minValue:_,maxValue:C},R||{})),M=(m,g,v,_)=>new a(m,{type:"choice",label:g,defaultValue:v,minValue:0,maxValue:_.length-1,choices:_});class F extends i{constructor(g){super(g),this._blocks=0}_generateWamParameterInfo(){let g=(v,_,C,R)=>{let D={};return D[`mod${v}Source`]=M(`mod${v}Source`,`Route ${v} Source`,_,["Off","LFO 1","LFO 2","Env 2","Env 3"]),D[`mod${v}Target`]=M(`mod${v}Target`,`Route ${v} Target`,C,["Off","Cutoff 1","Cutoff 2","Pitch","WT Pos","Warp","Volume","Pan"]),D[`mod${v}Amount`]=x(`mod${v}Amount`,`Route ${v} Amount`,R,-1,1),D};return Object.assign({bpm:x("bpm","Tempo",120,60,180,{units:"BPM"}),osc1Pos:x("osc1Pos","Osc 1 Position",.35,0,1),osc1Warp:M("osc1Warp","Osc 1 Warp Mode",1,c),osc1WarpAmt:x("osc1WarpAmt","Osc 1 Warp Amount",.3,0,1),osc1Level:x("osc1Level","Osc 1 Level",.7,0,1),osc1Oct:M("osc1Oct","Osc 1 Octave",2,["-2","-1","0","+1","+2"]),osc2Pos:x("osc2Pos","Osc 2 Position",.55,0,1),osc2Warp:M("osc2Warp","Osc 2 Warp Mode",2,c),osc2WarpAmt:x("osc2WarpAmt","Osc 2 Warp Amount",.35,0,1),osc2Level:x("osc2Level","Osc 2 Level",.55,0,1),osc2Oct:M("osc2Oct","Osc 2 Octave",1,["-2","-1","0","+1","+2"]),uniDetune:x("uniDetune","Unison Detune",.3,0,1),uniSpread:x("uniSpread","Unison Spread",.7,0,1),f1Type:M("f1Type","Filter 1 Type",0,["Low Pass","Band Pass","High Pass","Notch"]),f1Cutoff:x("f1Cutoff","Filter 1 Cutoff",1800,30,18e3,{units:"Hz",exponent:.6}),f1Res:x("f1Res","Filter 1 Resonance",.3,0,1),f2Type:M("f2Type","Filter 2 Type",2,["Low Pass","Band Pass","High Pass","Notch"]),f2Cutoff:x("f2Cutoff","Filter 2 Cutoff",5200,30,18e3,{units:"Hz",exponent:.6}),f2Res:x("f2Res","Filter 2 Resonance",.2,0,1),filterRoute:M("filterRoute","Filter Routing",1,["Serial","Parallel"]),filterMix:x("filterMix","Parallel Mix",.5,0,1),ampA:x("ampA","Amp Attack",.006,0,1),ampD:x("ampD","Amp Decay",.25,0,1),ampS:x("ampS","Amp Sustain",.75,0,1),ampR:x("ampR","Amp Release",.22,0,1),env2A:x("env2A","Mod Env 2 Attack",.005,0,1),env2D:x("env2D","Mod Env 2 Decay",.2,0,1),env2S:x("env2S","Mod Env 2 Sustain",.4,0,1),env2R:x("env2R","Mod Env 2 Release",.25,0,1),env3A:x("env3A","Mod Env 3 Attack",.02,0,1),env3D:x("env3D","Mod Env 3 Decay",.35,0,1),env3S:x("env3S","Mod Env 3 Sustain",.3,0,1),env3R:x("env3R","Mod Env 3 Release",.35,0,1),lfo1Rate:M("lfo1Rate","LFO 1 Rate",2,["1/1","1/2","1/4","1/8","1/16","1/8T","1/16T"]),lfo1Shape:M("lfo1Shape","LFO 1 Shape",0,["Sine","Triangle","Saw Up","Square"]),lfo2Rate:M("lfo2Rate","LFO 2 Rate",3,["1/1","1/2","1/4","1/8","1/16","1/8T","1/16T"]),lfo2Shape:M("lfo2Shape","LFO 2 Shape",1,["Sine","Triangle","Saw Up","Square"]),master:x("master","Master",.8,0,1)},g(1,1,1,.45),g(2,2,5,.25))}_initialize(){super._initialize();let g=r.sampleRate||48e3;this._sr=g,this._voices=[];for(let v=0;v<l;v++)this._voices.push({active:!1,pitch:60,freq:261.6,vel:.8,age:0,gate:!1,ph1:new Float32Array(d),ph2:new Float32Array(d),env:[{stage:0,level:0},{stage:0,level:0},{stage:0,level:0}],f1:new Float32Array(4),f2:new Float32Array(4)});this._age=0,this._lfoPhase=new Float32Array(2),this._tables=[null,null,null,null],this._tableKey=["","","",""]}_noteOn(g,v){let _=null,C=null;for(let D=0;D<l;D++){let A=this._voices[D];if(!A.active){_=A;break}(!C||A.age<C.age)&&(C=A)}_||(_=C);let R=440*Math.pow(2,(g-69)/12);_.active=!0,_.pitch=g,_.freq=R,_.vel=o(v,.05,1),_.gate=!0,_.age=++this._age,_.ph1.fill(0),_.ph2.fill(0),_.f1.fill(0),_.f2.fill(0);for(let D=0;D<3;D++)_.env[D].stage=1,_.env[D].level=0}_noteOff(g){for(let v=0;v<l;v++){let _=this._voices[v];if(_.active&&_.gate&&_.pitch===g){_.gate=!1;for(let C=0;C<3;C++)_.env[C].stage!==0&&(_.env[C].stage=4)}}}_allOff(){for(let g=0;g<l;g++){let v=this._voices[g];v.gate=!1,v.active=!1;for(let _=0;_<3;_++)v.env[_].stage=0,v.env[_].level=0}}_onMidi(g){let v=g&&g.bytes;if(!v||v.length<2)return;let _=v[0]&240,C=v[1]&127,R=v[2]==null?0:v[2]&127;_===144&&R>0?this._noteOn(C,R/127):_===128||_===144&&R===0?this._noteOff(C):_===176&&(C===123||C===120)&&this._allOff()}_getTable(g,v,_,C,R){let D=Math.round(_*60)/60,A=Math.round(C*60)/60,N=`${v}:${D}:${A}:${R}`;return this._tableKey[g]===N&&this._tables[g]?this._tables[g]:(this._tableKey[g]=N,this._tables[g]=E(v,D,A,R),this._tables[g])}_process(g,v,_,C){let R=C[0];if(!R||R.length===0)return;let D=R[0],A=R.length>1?R[1]:null,N=this._sr,U=this._parameterInterpolators,I=Y=>U[Y]?U[Y].values[g]:0,de=o(I("bpm"),60,180),xe=o(Math.round(I("osc1Warp")),0,4),K=o(Math.round(I("osc2Warp")),0,4),we=o(I("osc1Pos"),0,1),me=o(I("osc2Pos"),0,1),ke=o(I("osc1WarpAmt"),0,1),ve=o(I("osc2WarpAmt"),0,1),L=o(I("osc1Level"),0,1),T=o(I("osc2Level"),0,1),B=Math.round(I("osc1Oct"))-2,Q=Math.round(I("osc2Oct"))-2,ee=o(I("uniDetune"),0,1),fe=o(I("uniSpread"),0,1),ae=o(Math.round(I("f1Type")),0,3),le=o(I("f1Cutoff"),30,N*.42),ct=o(I("f1Res"),0,1),Oe=o(Math.round(I("f2Type")),0,3),ue=o(I("f2Cutoff"),30,N*.42),et=o(I("f2Res"),0,1),Ne=Math.round(I("filterRoute"))===1,Be=o(I("filterMix"),0,1),he=[[o(I("ampA"),0,1)*1.5,o(I("ampD"),0,1)*1.5,o(I("ampS"),0,1),o(I("ampR"),0,1)*2],[o(I("env2A"),0,1)*1.5,o(I("env2D"),0,1)*1.5,o(I("env2S"),0,1),o(I("env2R"),0,1)*2],[o(I("env3A"),0,1)*1.5,o(I("env3D"),0,1)*1.5,o(I("env3S"),0,1),o(I("env3R"),0,1)*2]],Tt=[0,0],pt=[o(Math.round(I("lfo1Shape")),0,3),o(Math.round(I("lfo2Shape")),0,3)];for(let Y=0;Y<2;Y++){let Fe=o(Math.round(I(`lfo${Y+1}Rate`)),0,w.length-1);Tt[Y]=de/60/w[Fe]/N}let He=[];for(let Y=1;Y<=2;Y++)He.push({src:o(Math.round(I(`mod${Y}Source`)),0,4),tgt:o(Math.round(I(`mod${Y}Target`)),0,7),amt:o(I(`mod${Y}Amount`),-1,1)});let tt=o(I("master"),0,1)*.62,dt=1/Math.sqrt(d),De=ee*45,ut=.35+ct*12,gt=.35+et*12,mt=this._voices,Ge=this._lfoPhase,ft=(Y,Fe)=>{let Me=Y-Math.floor(Y);return Fe===1?Me<.5?4*Me-1:3-4*Me:Fe===2?2*Me-1:Fe===3?Me<.5?1:-1:Math.sin(s*Me)};for(let Y=g;Y<v;Y++){for(let Ae=0;Ae<2;Ae++)Ge[Ae]+=Tt[Ae],Ge[Ae]>=1&&(Ge[Ae]-=1);let Fe=ft(Ge[0],pt[0]),Me=ft(Ge[1],pt[1]),ye=0,ht=0;for(let Ae=0;Ae<l;Ae++){let W=mt[Ae];if(!W.active)continue;let wt=S(W.env[0],he[0][0],he[0][1],he[0][2],he[0][3],N,W.gate),Lt=S(W.env[1],he[1][0],he[1][1],he[1][2],he[1][3],N,W.gate),Qe=S(W.env[2],he[2][0],he[2][1],he[2][2],he[2][3],N,W.gate);if(W.env[0].stage===0){W.active=!1;continue}let Ft=[0,Fe,Me,Lt,Qe],_e=[0,0,0,0,0,0,0,0];for(let ce=0;ce<2;ce++){let ze=He[ce];ze.src===0||ze.tgt===0||(_e[ze.tgt]+=Ft[ze.src]*ze.amt)}let It=o(le*Math.pow(2,_e[1]*5),25,N*.44),vt=o(ue*Math.pow(2,_e[2]*5),25,N*.44),qe=Math.tan(Math.PI*It/N),e=1/ut,u=1/(1+qe*(qe+e)),f=qe*u,P=qe*f,h=Math.tan(Math.PI*vt/N),O=1/gt,G=1/(1+h*(h+O)),te=h*G,re=h*te,Te=_e[3]*12,Le=W.freq*Math.pow(2,Te/12),Ie=((we+_e[4])%1+1)%1,Pe=((me+_e[4])%1+1)%1,$e=o(ke+_e[5],0,1),ne=o(ve+_e[5],0,1),$=this._getTable(0,xe,$e,Ie,1),se=this._getTable(1,K,ne,Pe,2),je=Le*Math.pow(2,B),X=Le*Math.pow(2,Q),oe=0,ge=0,Ee=_e[7];for(let ce=0;ce<d;ce++){let ze=d>1?ce/(d-1)*2-1:0,jt=o(ze*fe*.95+Ee,-1,1),ya=Math.cos((jt+1)*Math.PI*.25),_a=Math.sin((jt+1)*Math.PI*.25),Kt=Math.pow(2,ze*De/1200);W.ph1[ce]+=je*Kt/N,W.ph1[ce]>=1&&(W.ph1[ce]-=Math.floor(W.ph1[ce])),W.ph2[ce]+=X/Kt/N,W.ph2[ce]>=1&&(W.ph2[ce]-=Math.floor(W.ph2[ce]));let Yt=V($,W.ph1[ce])*L+V(se,W.ph2[ce])*T*.8;oe+=Yt*ya,ge+=Yt*_a}oe*=dt,ge*=dt;let be=oe,Ce=ge,J=W.f1[0],H=W.f1[1],j=W.f1[2],z=W.f1[3],q=be-H,Z=u*J+f*q,ie=H+f*J+P*q;J=2*Z-J,H=2*ie-H;let at=ae===0?ie:ae===1?Z:ae===2?be-e*Z-ie:be-e*Z;q=Ce-z,Z=u*j+f*q,ie=z+f*j+P*q,j=2*Z-j,z=2*ie-z;let rt=ae===0?ie:ae===1?Z:ae===2?Ce-e*Z-ie:Ce-e*Z;W.f1[0]=J,W.f1[1]=H,W.f1[2]=j,W.f1[3]=z;let Vt=Ne?oe:at,Nt=Ne?ge:rt;J=W.f2[0],H=W.f2[1],j=W.f2[2],z=W.f2[3],q=Vt-H,Z=G*J+te*q,ie=H+te*J+re*q,J=2*Z-J,H=2*ie-H;let Ht=Oe===0?ie:Oe===1?Z:Oe===2?Vt-O*Z-ie:Vt-O*Z;q=Nt-z,Z=G*j+te*q,ie=z+te*j+re*q,j=2*Z-j,z=2*ie-z;let Gt=Oe===0?ie:Oe===1?Z:Oe===2?Nt-O*Z-ie:Nt-O*Z;W.f2[0]=J,W.f2[1]=H,W.f2[2]=j,W.f2[3]=z;let xa=Ne?at*(1-Be)+Ht*Be:Ht,ka=Ne?rt*(1-Be)+Gt*Be:Gt,qt=wt*W.vel*Math.max(.05,1-Math.max(0,_e[6])*.85);ye+=xa*qt,ht+=ka*qt}let Je=Math.tanh(ye*tt*1.3)*.9,bt=Math.tanh(ht*tt*1.3)*.9;D[Y]=Number.isFinite(Je)?Je:0,A&&(A[Y]=Number.isFinite(bt)?bt:0)}if(this._blocks++,this._blocks>=8){this._blocks=0;try{this.port.postMessage({__ppMeter:{active:this._voices.some(Y=>Y.active)}})}catch{}}}}if(!n.PocketProdVitalSpectralProcessor){n.PocketProdVitalSpectralProcessor=F;try{r.registerProcessor(t,F)}catch(m){console.warn(m)}}return F},Rt=class extends Zt{static async addModules(r,n){await super.addModules(r,n),await We(r.audioWorklet,or,n)}constructor(r){super(r,{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}})}async setParameterValues(r){await super.setParameterValues(r);for(let n of Object.keys(r))this._onEvent({type:"wam-automation",data:r[n]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let n of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[n]})}},Ut=class extends Jt{constructor(r,n){super(r,n),Object.assign(this._descriptor,va)}async createAudioNode(){await Rt.addModules(this.audioContext,this.moduleId);let r=new Rt(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,n={},i={};try{let[e,u]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);n=e||{},i=u||{}}catch(e){console.warn("VitalSpectral GUI could not read parameters",e)}let a=new Map;for(let e of Object.values(n)){if(!e||typeof e!="object")continue;let u=typeof e.id=="string"&&e.id?e.id:"";u&&a.set(u,{...e,id:u})}let s=e=>{let u=i[e]?.value;return Number.isFinite(u)?u:a.get(e)?.defaultValue??0},o=(e,u)=>{a.get(e)&&Promise.resolve(r.setParameterValues({[e]:{id:e,value:u,normalized:!1}})).catch(()=>{})},l=e=>Math.max(0,Math.min(1,Number.isFinite(e)?e:0)),d=(e,u,f)=>Math.max(u,Math.min(f,Number.isFinite(e)?e:u)),p=e=>`${Math.round(l(e)*100)}%`,b=e=>e>=1e3?`${(e/1e3).toFixed(2)} kHz`:`${Math.round(e)} Hz`,c=e=>`${Math.round(l(e)*1e3)} ms`,w=e=>`${Math.round(l(e)*50)} ct`,y=e=>`${e>=0?"+":""}${Math.round(e*100)}%`,k="#22d3ee",E=["#22d3ee","#fbbf24"],V=ba({title:"VitalSpectral",subtitle:"SPECTRAL WAVETABLE",tagline:"Dark-neon spectral synth with animated 2D wavetable, dual filter response and draggable LFO shapes.",accent:k,variant:"obsidian",screws:!0,presetId:va.identifier,presets:[{name:"Init Saw",values:{bpm:120,osc1Pos:0,osc1Warp:0,osc1WarpAmt:0,osc1Level:.8,osc1Oct:2,osc2Pos:.5,osc2Warp:0,osc2WarpAmt:0,osc2Level:0,osc2Oct:2,uniDetune:.08,uniSpread:.4,f1Type:0,f1Cutoff:12e3,f1Res:.06,f2Type:2,f2Cutoff:14e3,f2Res:.05,filterRoute:0,filterMix:.5,ampA:.005,ampD:.3,ampS:.85,ampR:.18,env2A:.005,env2D:.2,env2S:.5,env2R:.25,env3A:.02,env3D:.35,env3S:.3,env3R:.35,lfo1Rate:2,lfo1Shape:0,lfo2Rate:3,lfo2Shape:1,mod1Source:0,mod1Target:0,mod1Amount:0,mod2Source:0,mod2Target:0,mod2Amount:0,master:.8}},{name:"Rage SuperLead",values:{bpm:120,osc1Pos:.25,osc1Warp:2,osc1WarpAmt:.45,osc1Level:.9,osc1Oct:3,osc2Pos:.7,osc2Warp:1,osc2WarpAmt:.5,osc2Level:.62,osc2Oct:3,uniDetune:.4,uniSpread:.8,f1Type:0,f1Cutoff:6200,f1Res:.3,f2Type:2,f2Cutoff:7200,f2Res:.2,filterRoute:1,filterMix:.5,ampA:.004,ampD:.2,ampS:.78,ampR:.22,env2A:.004,env2D:.2,env2S:.4,env2R:.25,env3A:.005,env3D:.25,env3S:.3,env3R:.3,lfo1Rate:3,lfo1Shape:0,lfo2Rate:2,lfo2Shape:1,mod1Source:1,mod1Target:1,mod1Amount:.22,mod2Source:3,mod2Target:6,mod2Amount:.15,master:.82}},{name:"Pluggnb Sine Bell",values:{bpm:120,osc1Pos:.88,osc1Warp:3,osc1WarpAmt:.35,osc1Level:.85,osc1Oct:3,osc2Pos:.78,osc2Warp:1,osc2WarpAmt:.3,osc2Level:.5,osc2Oct:4,uniDetune:.14,uniSpread:.6,f1Type:0,f1Cutoff:9e3,f1Res:.12,f2Type:2,f2Cutoff:11e3,f2Res:.1,filterRoute:1,filterMix:.45,ampA:.002,ampD:.24,ampS:.05,ampR:.32,env2A:.002,env2D:.18,env2S:.06,env2R:.3,env3A:.02,env3D:.25,env3S:.2,env3R:.3,lfo1Rate:3,lfo1Shape:0,lfo2Rate:3,lfo2Shape:1,mod1Source:3,mod1Target:4,mod1Amount:.4,mod2Source:2,mod2Target:5,mod2Amount:.18,master:.8}},{name:"Hyperpop Detune",values:{bpm:120,osc1Pos:.5,osc1Warp:4,osc1WarpAmt:.7,osc1Level:.85,osc1Oct:3,osc2Pos:.3,osc2Warp:2,osc2WarpAmt:.65,osc2Level:.72,osc2Oct:3,uniDetune:.88,uniSpread:.95,f1Type:0,f1Cutoff:11500,f1Res:.22,f2Type:2,f2Cutoff:12500,f2Res:.15,filterRoute:1,filterMix:.55,ampA:.003,ampD:.25,ampS:.8,ampR:.28,env2A:.005,env2D:.25,env2S:.45,env2R:.3,env3A:.02,env3D:.3,env3S:.3,env3R:.35,lfo1Rate:4,lfo1Shape:1,lfo2Rate:2,lfo2Shape:0,mod1Source:1,mod1Target:4,mod1Amount:.3,mod2Source:2,mod2Target:5,mod2Amount:.45,master:.82}},{name:"Sub Zero 808",values:{bpm:120,osc1Pos:.02,osc1Warp:0,osc1WarpAmt:.05,osc1Level:.9,osc1Oct:1,osc2Pos:.05,osc2Warp:1,osc2WarpAmt:.1,osc2Level:.35,osc2Oct:1,uniDetune:.05,uniSpread:.2,f1Type:0,f1Cutoff:380,f1Res:.14,f2Type:2,f2Cutoff:2400,f2Res:.08,filterRoute:0,filterMix:.45,ampA:.002,ampD:.3,ampS:.9,ampR:.06,env2A:.002,env2D:.22,env2S:.4,env2R:.15,env3A:.002,env3D:.2,env3S:.1,env3R:.2,lfo1Rate:2,lfo1Shape:0,lfo2Rate:3,lfo2Shape:1,mod1Source:3,mod1Target:1,mod1Amount:.28,mod2Source:0,mod2Target:0,mod2Amount:0,master:.88}},{name:"Dark Pad Choir",values:{bpm:120,osc1Pos:.7,osc1Warp:3,osc1WarpAmt:.45,osc1Level:.7,osc1Oct:2,osc2Pos:.8,osc2Warp:2,osc2WarpAmt:.45,osc2Level:.62,osc2Oct:2,uniDetune:.52,uniSpread:.9,f1Type:0,f1Cutoff:1050,f1Res:.18,f2Type:2,f2Cutoff:4800,f2Res:.12,filterRoute:1,filterMix:.5,ampA:.55,ampD:.55,ampS:.86,ampR:.75,env2A:.5,env2D:.55,env2S:.55,env2R:.6,env3A:.45,env3D:.6,env3S:.5,env3R:.6,lfo1Rate:0,lfo1Shape:0,lfo2Rate:2,lfo2Shape:1,mod1Source:1,mod1Target:1,mod1Amount:.25,mod2Source:4,mod2Target:5,mod2Amount:.3,master:.78}},{name:"Acid Squelch",values:{bpm:120,osc1Pos:.12,osc1Warp:1,osc1WarpAmt:.65,osc1Level:.92,osc1Oct:2,osc2Pos:.15,osc2Warp:0,osc2WarpAmt:.2,osc2Level:.15,osc2Oct:2,uniDetune:.05,uniSpread:.25,f1Type:0,f1Cutoff:300,f1Res:.88,f2Type:1,f2Cutoff:1800,f2Res:.2,filterRoute:0,filterMix:.3,ampA:.002,ampD:.22,ampS:.62,ampR:.1,env2A:.002,env2D:.1,env2S:.04,env2R:.15,env3A:.02,env3D:.2,env3S:.2,env3R:.3,lfo1Rate:5,lfo1Shape:0,lfo2Rate:3,lfo2Shape:2,mod1Source:3,mod1Target:1,mod1Amount:.9,mod2Source:2,mod2Target:5,mod2Amount:.3,master:.78}},{name:"Lush Pad",values:{bpm:120,osc1Pos:.3,osc1Warp:1,osc1WarpAmt:.4,osc1Level:.72,osc1Oct:2,osc2Pos:.6,osc2Warp:2,osc2WarpAmt:.4,osc2Level:.6,osc2Oct:2,uniDetune:.55,uniSpread:.9,f1Type:0,f1Cutoff:1400,f1Res:.25,f2Type:2,f2Cutoff:6e3,f2Res:.15,filterRoute:1,filterMix:.5,ampA:.4,ampD:.5,ampS:.82,ampR:.55,env2A:.35,env2D:.5,env2S:.45,env2R:.25,env3A:.02,env3D:.35,env3S:.3,env3R:.35,lfo1Rate:2,lfo1Shape:0,lfo2Rate:3,lfo2Shape:1,mod1Source:1,mod1Target:1,mod1Amount:.25,mod2Source:2,mod2Target:5,mod2Amount:.3,master:.78}},{name:"Morph Motion",values:{bpm:120,osc1Pos:.4,osc1Warp:4,osc1WarpAmt:.7,osc1Level:.75,osc1Oct:2,osc2Pos:.5,osc2Warp:3,osc2WarpAmt:.55,osc2Level:.6,osc2Oct:3,uniDetune:.42,uniSpread:.85,f1Type:0,f1Cutoff:1900,f1Res:.45,f2Type:1,f2Cutoff:4200,f2Res:.3,filterRoute:1,filterMix:.55,ampA:.12,ampD:.35,ampS:.75,ampR:.45,env2A:.005,env2D:.2,env2S:.4,env2R:.25,env3A:.02,env3D:.35,env3S:.3,env3R:.35,lfo1Rate:2,lfo1Shape:0,lfo2Rate:3,lfo2Shape:1,mod1Source:1,mod1Target:4,mod1Amount:.5,mod2Source:2,mod2Target:6,mod2Amount:-.25,master:.78}},{name:"Glass Pluck",values:{bpm:120,osc1Pos:.65,osc1Warp:3,osc1WarpAmt:.5,osc1Level:.78,osc1Oct:3,osc2Pos:.25,osc2Warp:1,osc2WarpAmt:.3,osc2Level:.4,osc2Oct:2,uniDetune:.22,uniSpread:.75,f1Type:0,f1Cutoff:3400,f1Res:.36,f2Type:2,f2Cutoff:7200,f2Res:.2,filterRoute:1,filterMix:.5,ampA:.005,ampD:.16,ampS:.06,ampR:.3,env2A:.005,env2D:.18,env2S:.1,env2R:.25,env3A:.02,env3D:.35,env3S:.3,env3R:.35,lfo1Rate:2,lfo1Shape:0,lfo2Rate:3,lfo2Shape:1,mod1Source:3,mod1Target:1,mod1Amount:.65,mod2Source:2,mod2Target:5,mod2Amount:.35,master:.8}}]}),S=V.root,x=V.body;S.classList.add("pp-vt"),S.style.background="radial-gradient(120% 95% at 82% 0%, rgba(34,211,238,0.26), transparent 56%), radial-gradient(95% 70% at 12% 4%, rgba(124,58,237,0.3), transparent 60%), linear-gradient(160deg, #07131c 0%, #060912 52%, #0a1020 100%)",S.style.borderColor="rgba(34,211,238,0.28)",S.style.setProperty("--wgk-ink","#ecfeff"),S.style.setProperty("--wgk-ink-soft","#9db9c9"),S.style.setProperty("--wgk-line","rgba(34,211,238,0.2)"),S.style.setProperty("--wgk-inset","rgba(4,9,17,0.55)"),S.style.setProperty("--wgk-value-bg","rgba(4,8,15,0.88)"),Ye("pp-vt-style",`.pp-vt .pp-wgk-title{letter-spacing:0.08em;text-shadow:0 0 16px rgba(34,211,238,0.48);}
.pp-vt .pp-wgk-kicker{color:#a78bfa;}
.pp-vt .pp-wgk-subtitle{color:#fbbf24;text-shadow:0 0 10px rgba(251,191,36,0.32);}
.pp-vt .pp-wgk-tagline{color:#a8c1d2;}
.pp-vt-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(34,211,238,0.26);background:linear-gradient(90deg, rgba(34,211,238,0.08), rgba(167,139,250,0.08));font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-vt-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#cffafe;letter-spacing:0.02em;}
.pp-vt-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#fbbf24;letter-spacing:0.06em;}
.pp-vt-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(34,211,238,0.24);background:#050b13;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 22px rgba(0,0,0,0.46);}
.pp-vt-lfo-canvas{touch-action:none;cursor:crosshair;}
.pp-vt-tabs .pp-wgk-btn{min-height:38px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;background:linear-gradient(180deg, rgba(34,211,238,0.08), rgba(0,0,0,0.24));}
.pp-vt-card{display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 8px 9px;border-radius:11px;border:1px solid rgba(34,211,238,0.18);background:linear-gradient(180deg, rgba(255,255,255,0.045), rgba(0,0,0,0.2));box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);box-sizing:border-box;}
.pp-vt-cardtitle{display:flex;align-items:center;gap:6px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8.5px;font-weight:700;letter-spacing:0.11em;text-transform:uppercase;line-height:1.3;min-width:0;}
.pp-vt-cardtitle::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;}
.pp-vt-hint{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;letter-spacing:0.05em;color:#7193a6;line-height:1.45;}
@media (max-width:460px){.pp-vt .pp-vt-oscgrid{grid-template-columns:minmax(0,1fr) !important;}}.pp-vt .pp-vt-oscgrid>*{min-width:0;}
@media (max-width:350px){.pp-vt .pp-wgk-title-wrap{flex-basis:100%;}.pp-vt .pp-wgk-subtitle{text-align:left;}}`);let M=new Map,F=new Map,m=(e,u,f={})=>{let P=a.get(u);if(!P)return null;f.format&&(P.format=f.format);let h=wa(r,P,s(u),{accent:f.accent||k,size:f.size||56,cap:f.cap||"obsidian",label:f.label,format:f.format});return M.set(u,h),e.appendChild(h.el),h},g=(e,u,f={})=>{let P=a.get(u);if(!P)return null;let h=Array.isArray(P.choices)&&P.choices.length?P.choices:["Off","On"],O=f.labels||h,G=Ct(O,Math.round(s(u)),{accent:f.accent||k,variant:f.variant||"pill",columns:f.columns||Math.min(O.length,4),ariaLabel:f.label||P.label||u,node:r,paramId:u,defaultIndex:Math.round(P.defaultValue??0),onChange:te=>{o(u,te),f.after&&f.after(te),De()}});return F.set(u,G),f.className&&G.el.classList.add(f.className),e.appendChild(G.el),G},v=e=>{let u=M.get(e);return u?u.getValue():s(e)},_=e=>{let u=F.get(e);return u?u.getIndex():Math.round(s(e))},C=(e,u)=>{let f=a.get(e)?.choices;return Array.isArray(f)&&f[Math.max(0,Math.min(f.length-1,_(e)))]||u},R=document.createElement("div");R.className="pp-vt-strip";let D=document.createElement("span"),A=document.createElement("span");R.append(D,A),x.appendChild(R);let N=document.createElement("div");N.style.cssText="display:flex;flex-direction:column;gap:9px;min-width:0;";let U=document.createElement("div");U.style.cssText="display:flex;flex-direction:column;gap:9px;min-width:0;display:none;";let I=document.createElement("div");I.style.cssText="display:flex;flex-direction:column;gap:9px;min-width:0;display:none;";let de=document.createElement("canvas");de.width=520,de.height=224,de.className="pp-vt-canvas",de.setAttribute("aria-label","VitalSpectral animated 2D wavetable visualizer"),N.appendChild(de),N.appendChild(lt("Wavetable Oscillators"));let xe=Ve(2,{gap:"7px",narrowCols:1});xe.classList.add("pp-vt-oscgrid");let K=(e,u)=>{let f=document.createElement("div");f.className="pp-vt-card";let P=document.createElement("div");P.className="pp-vt-cardtitle",P.style.color=u,P.textContent=`OSC ${e} \xB7 SPECTRAL`,f.appendChild(P),g(f,`osc${e}Warp`,{accent:u,columns:2,label:`Osc ${e} Warp Mode`});let h=Ve(3,{gap:"5px 4px",narrowCols:2});m(h,`osc${e}Pos`,{accent:u,format:p,size:52,label:"Position"}),m(h,`osc${e}WarpAmt`,{accent:u,format:p,size:52,label:"Warp"}),m(h,`osc${e}Level`,{accent:u,format:p,size:52,label:"Level"}),f.appendChild(h),g(f,`osc${e}Oct`,{accent:u,columns:5,variant:"segment",label:`Osc ${e} Octave`}),xe.appendChild(f)};K(1,"#22d3ee"),K(2,"#a78bfa"),N.appendChild(xe);let we=document.createElement("div");we.className="pp-vt-card";let me=document.createElement("div");me.className="pp-vt-cardtitle",me.style.color="#f472b6",me.textContent="SPECTRAL UNISON + OUTPUT",we.appendChild(me);let ke=Ve(3,{gap:"6px 4px",narrowCols:2});m(ke,"uniDetune",{accent:"#f472b6",format:w,size:56}),m(ke,"uniSpread",{accent:"#f472b6",format:p,size:56}),m(ke,"master",{accent:"#fef3c7",format:p,size:56}),we.appendChild(ke),N.appendChild(we);let ve=document.createElement("canvas");ve.width=520,ve.height=190,ve.className="pp-vt-canvas",ve.setAttribute("aria-label","VitalSpectral dual filter response visualizer"),U.appendChild(ve),U.appendChild(lt("Dual Filters"));let L=Ve(2,{gap:"7px",narrowCols:1}),T=(e,u)=>{let f=document.createElement("div");f.className="pp-vt-card";let P=document.createElement("div");P.className="pp-vt-cardtitle",P.style.color=u,P.textContent=`FILTER ${e}`,f.appendChild(P),g(f,`f${e}Type`,{accent:u,columns:2,label:`Filter ${e} Type`});let h=Ve(2,{gap:"5px"});m(h,`f${e}Cutoff`,{accent:u,format:b,size:56,label:"Cutoff"}),m(h,`f${e}Res`,{accent:u,format:p,size:56,label:"Res"}),f.appendChild(h),L.appendChild(f)};T(1,"#22d3ee"),T(2,"#fbbf24"),U.appendChild(L);let B=document.createElement("div");B.className="pp-vt-card";let Q=document.createElement("div");Q.className="pp-vt-cardtitle",Q.style.color="#e2e8f0",Q.textContent="FILTER ROUTING",B.appendChild(Q),g(B,"filterRoute",{accent:"#e2e8f0",columns:2});let ee=Ve(3,{gap:"6px"});m(ee,"filterMix",{accent:"#e2e8f0",format:p,size:54,label:"Mix"}),B.appendChild(ee),U.appendChild(B),U.appendChild(lt("Envelopes")),[["AMP ENVELOPE","amp","#22d3ee"],["MOD ENVELOPE 2","env2","#a78bfa"],["MOD ENVELOPE 3","env3","#fbbf24"]].forEach(([e,u,f])=>{let P=document.createElement("div");P.className="pp-vt-card";let h=document.createElement("div");h.className="pp-vt-cardtitle",h.style.color=f,h.textContent=e,P.appendChild(h);let O=Ve(4,{gap:"5px 4px",narrowCols:2});[["Attack","A",c],["Decay","D",c],["Sustain","S",p],["Release","R",c]].forEach(([te,re,Te])=>m(O,`${u}${re}`,{accent:f,format:Te,size:50,label:te})),P.appendChild(O),U.appendChild(P)});let ae=[null,null],le=0,ct=[],Oe=Ct(["LFO 1","LFO 2"],0,{accent:"#f472b6",variant:"pill",columns:2,ariaLabel:"Select LFO to edit",onChange:e=>{le=e,ct.forEach((u,f)=>{u.style.display=f===le?"":"none"}),De()}});I.appendChild(Oe.el);let ue=document.createElement("canvas");ue.width=520,ue.height=156,ue.className="pp-vt-canvas pp-vt-lfo-canvas",ue.setAttribute("aria-label","Draggable vital LFO shape editor"),I.appendChild(ue);let et=document.createElement("div");et.className="pp-vt-hint",et.textContent="DRAG THE SHAPE POINTS \xB7 RELEASE TO SNAP TO THE NEAREST LFO SHAPE \xB7 SELECT LFO 1 / 2 ABOVE",I.appendChild(et);for(let e=1;e<=2;e++){let u=document.createElement("div");u.className="pp-vt-card",u.style.display=e===1?"":"none";let f=E[e-1],P=document.createElement("div");P.className="pp-vt-cardtitle",P.style.color=f,P.textContent=`LFO ${e} \xB7 TEMPO SYNC`,u.appendChild(P),g(u,`lfo${e}Shape`,{accent:f,columns:4,label:`LFO ${e} Shape`,after:()=>{ae[e-1]=null}}),g(u,`lfo${e}Rate`,{accent:f,columns:4,label:`LFO ${e} Rate`}),ct.push(u),I.appendChild(u)}let Ne=document.createElement("div");Ne.className="pp-vt-card";let Be=document.createElement("div");Be.className="pp-vt-cardtitle",Be.style.color="#5ce1b9",Be.textContent="GLOBAL TEMPO / MATRIX",Ne.appendChild(Be);let he=Ve(2,{gap:"6px"});m(he,"bpm",{accent:"#5ce1b9",format:e=>`${Math.round(e)} BPM`,size:56}),Ne.appendChild(he),I.appendChild(Ne),I.appendChild(lt("Modulation Routes")),[1,2].forEach(e=>{let u=document.createElement("div");u.className="pp-vt-card";let f=e===1?"#22d3ee":"#a78bfa",P=document.createElement("div");P.className="pp-vt-cardtitle",P.style.color=f,P.textContent=`ROUTE ${e}`,u.appendChild(P),g(u,`mod${e}Source`,{accent:f,columns:3,label:`Route ${e} Source`}),g(u,`mod${e}Target`,{accent:f,columns:4,label:`Route ${e} Target`});let h=Ve(2,{gap:"6px"});m(h,`mod${e}Amount`,{accent:f,format:y,size:56,label:"Amount"}),u.appendChild(h),I.appendChild(u)});let pt=[N,U,I];x.appendChild(N),x.appendChild(U),x.appendChild(I);let He=0,tt=Ct(["OSC","FX","MATRIX"],0,{accent:"#22d3ee",variant:"segment",columns:3,ariaLabel:"VitalSpectral tabs",onChange:e=>dt(e)});tt.el.classList.add("pp-vt-tabs"),x.insertBefore(tt.el,N);function dt(e){He=e,pt.forEach((u,f)=>{u.style.display=f===He?"flex":"none"}),De()}function De(){let e=C("osc1Warp","Harmonic Stretch"),u=C("osc2Warp","Smear"),f=C("filterRoute","Parallel"),P=le+1,h=C(`lfo${P}Shape`,"Sine"),O=C(`lfo${P}Rate`,"1/4");D.textContent=`OSC1 ${e.toUpperCase()} ${p(v("osc1WarpAmt"))} \xB7 OSC2 ${u.toUpperCase()} ${p(v("osc2WarpAmt"))} \xB7 ${f.toUpperCase()}`,A.textContent=`LFO ${P} ${h.toUpperCase()} \xB7 ${O} \xB7 ${Math.round(v("bpm"))} BPM`}let ut=e=>{let u=e&&e.detail&&e.detail.data;if(!u||!u.id||!a.has(u.id))return;let f=a.get(u.id),P=Number(u.value);if(Number.isFinite(P)){if(u.normalized&&(P=f.minValue+P*(f.maxValue-f.minValue)),M.has(u.id)&&M.get(u.id).setFromCode(P),F.has(u.id)){F.get(u.id).setIndex(Math.round(P));let h=/^lfo([12])Shape$/.exec(u.id);h&&(ae[Number(h[1])-1]=null)}De()}};r.addEventListener("wam-automation",ut);let gt=(e,u,f,P)=>{let h=P-Math.floor(P),O=Math.sin(Math.PI*2*h)*.68+Math.sin(Math.PI*2*h*2+e*3.2)*.2+Math.sin(Math.PI*2*h*3+e*5.1)*.1,G=O;return u===1?G=Math.sin(Math.PI*2*h+f*Math.sin(Math.PI*2*h*3+e*2.2)*1.3):u===2?G=Math.tanh(O*(1+f*4.2)*(.65+e*1.1)):u===3?G=Math.sin(Math.PI*2*h+Math.sin(Math.PI*2*h*5+e*4)*f*2.1):u===4&&(G=Math.sin(Math.PI*2*h+Math.sin(Math.PI*2*h*2+Math.sin(Math.PI*2*h*3)*f*2)*f*2)),d(G*.92,-1,1)},mt=(e,u,f,P)=>{let h=u-f,O;e===0?O=1/(1+Math.pow(Math.max(0,h+.62)/.24,5.2)):e===1?O=Math.exp(-Math.pow(h/.16,2)):e===2?O=1-1/(1+Math.pow(Math.max(0,h+.62)/.24,5.2)):O=1-.86*Math.exp(-Math.pow(h/.14,2));let G=Math.exp(-Math.pow(h/.11,2))*(.3+P*1.05);return d(O*.8+G,0,1.32)},Ge=de.getContext("2d"),ft=ve.getContext("2d"),Y=ue.getContext("2d"),Fe=!0,Me=0,ye=0,ht=0,Je={active:!1},bt=()=>{let e=Ge;if(!e)return;let u=de.width,f=de.height;e.clearRect(0,0,u,f);let P=e.createLinearGradient(0,0,u,f);P.addColorStop(0,"#081420"),P.addColorStop(.52,"#050a12"),P.addColorStop(1,"#080d1c"),e.fillStyle=P,e.fillRect(0,0,u,f);let h=e.createRadialGradient(u*.42,f*.5,20,u*.42,f*.5,u*.6),O=Je.active?.19+Math.sin(ye*6)*.05:.11;h.addColorStop(0,`rgba(34,211,238,${O})`),h.addColorStop(.55,"rgba(124,58,237,0.1)"),h.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=h,e.fillRect(0,0,u,f);let G=l(v("osc1Pos")),te=l(v("osc2Pos")),re=_("osc1Warp"),Te=_("osc2Warp"),Le=l(v("osc1WarpAmt")),Ie=l(v("osc2WarpAmt")),Pe=l(v("osc1Level")),$e=l(v("osc2Level")),ne=108,$=56,se=34;for(let X=0;X<se;X++){let oe=X/(se-1),ge=Math.exp(-Math.pow((oe-(.2+G*.5))/.22,2)),Ee=.55+.45*Math.sin(ye*(1.7+X*.11)+X*.6+te*4),be=14+(ge*64+22*Math.pow(1-oe,1.8))*(.55+.45*Ee)*(.5+(Le+Ie)*.35),Ce=28+oe*(u-56),J=e.createLinearGradient(0,ne-be,0,ne+be);J.addColorStop(0,"rgba(34,211,238,0.22)"),J.addColorStop(.5,"rgba(167,139,250,0.12)"),J.addColorStop(1,"rgba(251,191,36,0.04)"),e.fillStyle=J,e.fillRect(Ce-3,ne-be,6,be*2)}e.strokeStyle="rgba(255,255,255,0.055)",e.lineWidth=1;for(let X=1;X<8;X++){let oe=u/8*X;e.beginPath(),e.moveTo(oe,30),e.lineTo(oe,f-24),e.stroke()}e.strokeStyle="rgba(255,255,255,0.12)",e.beginPath(),e.moveTo(18,ne),e.lineTo(u-18,ne),e.stroke();for(let X=3;X>=0;X--){let oe=l(G+(X-1.5)*.09);e.beginPath();for(let ge=0;ge<=100;ge++){let Ee=ge/100,be=gt(oe,re,Le,Ee*2+ye*.35),Ce=24+Ee*(u-48),J=ne-be*$*(.38+Pe*.36)*(.8+X*.07);ge===0?e.moveTo(Ce,J):e.lineTo(Ce,J)}e.strokeStyle=`rgba(34,211,238,${.13-X*.025})`,e.lineWidth=1.2,e.stroke()}let je=(X,oe,ge,Ee,be,Ce,J)=>{let H=[];for(let z=0;z<=150;z++){let q=z/150,Z=gt(X,oe,ge,q*2+ye*(.4+Ce));H.push({x:24+q*(u-48),y:ne-Z*$*(.45+Ee*.55)})}e.beginPath(),H.forEach((z,q)=>q===0?e.moveTo(z.x,z.y):e.lineTo(z.x,z.y)),e.lineTo(u-24,ne),e.lineTo(24,ne),e.closePath();let j=e.createLinearGradient(0,ne-$,0,ne+$);j.addColorStop(0,`${be}2e`),j.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=j,e.fill(),e.save(),e.shadowColor=J,e.shadowBlur=12,e.strokeStyle=be,e.lineWidth=2.2,e.lineJoin="round",e.beginPath(),H.forEach((z,q)=>q===0?e.moveTo(z.x,z.y):e.lineTo(z.x,z.y)),e.stroke(),e.restore()};je(l(te+Math.sin(ye*.6)*.02),Te,Ie,$e,"#a78bfa",.16,"#a78bfa"),je(l(G+Math.sin(ye*.45)*.015),re,Le,Pe,"#22d3ee",.28,"#22d3ee"),e.font='700 13px "Space Grotesk", system-ui, sans-serif',e.textBaseline="top",e.textAlign="left",e.fillStyle="#67e8f9",e.fillText("VITALSPECTRAL \xB7 2D WAVETABLE",24,10),e.font='700 10px "JetBrains Mono", ui-monospace, monospace',e.textAlign="right",e.fillStyle="#c4b5fd",e.fillText(`OSC1 ${C("osc1Warp","WARP").toUpperCase()} \xB7 OSC2 ${C("osc2Warp","WARP").toUpperCase()}`,u-24,12),e.textAlign="left",e.fillStyle="#fbbf24",e.fillText(`UNISON ${Math.round(v("uniDetune")*50)} ct \xB7 SPREAD ${p(v("uniSpread"))} \xB7 MASTER ${p(v("master"))}`,24,f-20),e.textAlign="right",e.fillStyle="#8ee8f5",e.fillText(Je.active?"\u25CF VOICE ACTIVE":"\u25CB READY \xB7 SPECTRAL",u-24,f-20)},Ae=()=>{let e=ft;if(!e)return;let u=ve.width,f=ve.height;e.clearRect(0,0,u,f);let P=e.createLinearGradient(0,0,u,f);P.addColorStop(0,"#07131f"),P.addColorStop(.55,"#050a12"),P.addColorStop(1,"#0b0d1d"),e.fillStyle=P,e.fillRect(0,0,u,f);let h={x:26,y:34,w:u-52,h:f-68};e.fillStyle="rgba(255,255,255,0.022)",e.fillRect(h.x,h.y,h.w,h.h),e.strokeStyle="rgba(34,211,238,0.12)",e.lineWidth=1;for(let H=0;H<=4;H++){let j=h.x+h.w*H/4;e.beginPath(),e.moveTo(j,h.y),e.lineTo(j,h.y+h.h),e.stroke()}for(let H=0;H<=4;H++){let j=h.y+h.h*H/4;e.beginPath(),e.moveTo(h.x,j),e.lineTo(h.x+h.w,j),e.stroke()}let O=_("f1Type"),G=_("f2Type"),te=v("f1Cutoff"),re=v("f2Cutoff"),Te=l(v("f1Res")),Le=l(v("f2Res")),Ie=l(Math.log(Math.max(30,te)/30)/Math.log(18e3/30)),Pe=l(Math.log(Math.max(30,re)/30)/Math.log(18e3/30)),$e=_("filterRoute"),ne=l(v("filterMix")),$=120,se=[],je=[],X=[];for(let H=0;H<=$;H++){let j=H/$,z=mt(O,j,Ie,Te),q=mt(G,j,Pe,Le);se.push(z),je.push(q),X.push(d($e===0?z*q*1.15:z*(1-ne)+q*ne,0,1.32))}let oe=(H,j,z,q)=>{e.save(),e.beginPath(),H.forEach((Z,ie)=>{let at=h.x+ie/$*h.w,rt=h.y+h.h-Math.min(1.25,Z)*h.h*.78-4;ie===0?e.moveTo(at,rt):e.lineTo(at,rt)}),e.strokeStyle=j,e.lineWidth=z,e.lineJoin="round",q&&(e.shadowColor=q,e.shadowBlur=10),e.stroke(),e.restore()};oe(se,"rgba(34,211,238,0.62)",1.6,"#22d3ee"),oe(je,"rgba(251,191,36,0.62)",1.6,"#fbbf24"),oe(X,"#f8fafc",2.2,"#e2e8f0");let ge=(ye*.16+.05)%1,Ee=h.x+ge*h.w,be=Math.min($,Math.round(ge*$)),Ce=h.y+h.h-Math.min(1.25,X[be])*h.h*.78-4;e.fillStyle="rgba(248,250,252,0.055)",e.fillRect(Ee-14,h.y,28,h.h),e.strokeStyle="rgba(248,250,252,0.22)",e.lineWidth=1,e.beginPath(),e.moveTo(Ee,h.y),e.lineTo(Ee,h.y+h.h),e.stroke(),e.save(),e.shadowColor="#f8fafc",e.shadowBlur=12,e.fillStyle="#ffffff",e.beginPath(),e.arc(Ee,Ce,3.2+Math.sin(ye*6)*.8,0,Math.PI*2),e.fill(),e.restore();let J=(H,j,z)=>{let q=h.x+H*h.w;e.strokeStyle=j,e.lineWidth=1.2,e.setLineDash([4,4]),e.beginPath(),e.moveTo(q,h.y),e.lineTo(q,h.y+h.h),e.stroke(),e.setLineDash([]),e.fillStyle=j,e.beginPath(),e.arc(q,h.y+2,3.4,0,Math.PI*2),e.fill(),e.font='700 9px "JetBrains Mono", ui-monospace, monospace',e.textAlign="center",e.textBaseline="bottom",e.fillText(z,q,h.y-2)};J(Ie,"#22d3ee","F1"),J(Pe,"#fbbf24","F2"),e.font='700 13px "Space Grotesk", system-ui, sans-serif',e.textBaseline="top",e.textAlign="left",e.fillStyle="#e0f2fe",e.fillText("DUAL FILTER RESPONSE",24,9),e.font='700 10px "JetBrains Mono", ui-monospace, monospace',e.textAlign="right",e.fillStyle=$e===0?"#67e8f9":"#fbbf24",e.fillText(`${C("filterRoute","PARALLEL").toUpperCase()} \xB7 MIX ${Math.round(ne*100)}%`,u-24,11),e.textAlign="left",e.fillStyle="rgba(148,197,220,0.75)",e.fillText("30 Hz",h.x,f-22),e.textAlign="right",e.fillText("18 kHz",h.x+h.w,f-22)},W=(e,u)=>e===1?4*Math.abs((u+.25)%1-.5)-1:e===2?2*((u+.5)%1)-1:e===3?u<.5?1:-1:Math.sin(u*Math.PI*2),wt=e=>{if(ae[e])return ae[e].slice();let u=F.get(`lfo${e+1}Shape`)?.getIndex()??Math.round(s(`lfo${e+1}Shape`));return Array.from({length:16},(f,P)=>W(u,P/15))},Lt=()=>{let e=Y;if(!e)return;let u=ue.width,f=ue.height;e.clearRect(0,0,u,f);let P=e.createLinearGradient(0,0,u,f);P.addColorStop(0,"#07131f"),P.addColorStop(1,"#070b16"),e.fillStyle=P,e.fillRect(0,0,u,f);let h=E[le];e.strokeStyle="rgba(255,255,255,0.07)",e.lineWidth=1;for(let $=1;$<8;$++){let se=u/8*$;e.beginPath(),e.moveTo(se,28),e.lineTo(se,f-18),e.stroke()}for(let $=1;$<4;$++){let se=28+(f-46)*$/4;e.beginPath(),e.moveTo(16,se),e.lineTo(u-16,se),e.stroke()}let O=28+(f-46)*.5;e.strokeStyle="rgba(255,255,255,0.16)",e.beginPath(),e.moveTo(16,O),e.lineTo(u-16,O),e.stroke();let G=wt(le),te=(f-46)*.42,re=G.map(($,se)=>({x:18+se/15*(u-36),y:O-d($,-1,1)*te}));e.beginPath(),re.forEach(($,se)=>se===0?e.moveTo($.x,$.y):e.lineTo($.x,$.y)),e.lineTo(re[re.length-1].x,O),e.lineTo(re[0].x,O),e.closePath();let Te=e.createLinearGradient(0,O-te,0,O+te);Te.addColorStop(0,`${h}38`),Te.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=Te,e.fill(),e.save(),e.shadowColor=h,e.shadowBlur=12,e.strokeStyle=h,e.lineWidth=2.4,e.lineJoin="round",e.beginPath(),re.forEach(($,se)=>se===0?e.moveTo($.x,$.y):e.lineTo($.x,$.y)),e.stroke(),e.restore(),re.forEach($=>{e.fillStyle=ae[le]?"#fff7ed":h,e.beginPath(),e.arc($.x,$.y,3.4,0,Math.PI*2),e.fill()});let Le=18+ye*.22%1*(u-36),Ie=(Le-18)/(u-36)*15,Pe=Math.floor(Ie),$e=Math.min(15,Pe+1),ne=re[Pe].y+(re[$e].y-re[Pe].y)*(Ie-Pe);e.fillStyle="#fff",e.beginPath(),e.arc(Le,ne,4.2,0,Math.PI*2),e.fill(),e.font='700 13px "Space Grotesk", system-ui, sans-serif',e.textAlign="left",e.textBaseline="top",e.fillStyle=h,e.fillText(`LFO ${le+1} SHAPE \xB7 DRAG POINTS`,18,9),e.font='700 10px "JetBrains Mono", ui-monospace, monospace',e.textAlign="right",e.fillStyle="#e0f2fe",e.fillText(`SHAPE ${String(C(`lfo${le+1}Shape`,"SINE")).toUpperCase()} \xB7 RATE ${String(C(`lfo${le+1}Rate`,"\u2014"))}`,u-18,10)},Qe=null,Ft=e=>{let u=ue.getBoundingClientRect(),f=l((e.clientX-u.left)/Math.max(1,u.width)),P=l((e.clientY-u.top)/Math.max(1,u.height));return{idx:Math.round(f*15),val:d(1-P*2.15,-1,1)}},_e=e=>{let u=Ft(e),f=wt(le);f[u.idx]=u.val,ae[le]=f},It=()=>{let e=ae[le];if(!e)return;let u=0,f=1/0;for(let h=0;h<4;h++){let O=0;for(let G=0;G<16;G++){let te=e[G]-W(h,G/15);O+=te*te}O<f&&(f=O,u=h)}ae[le]=null;let P=F.get(`lfo${le+1}Shape`);P&&P.setIndex(u),o(`lfo${le+1}Shape`,u),De()};ue.addEventListener("pointerdown",e=>{Qe=e.pointerId;try{ue.setPointerCapture(e.pointerId)}catch{}_e(e),e.preventDefault()}),ue.addEventListener("pointermove",e=>{Qe===e.pointerId&&(_e(e),e.preventDefault())});let vt=e=>{Qe===e.pointerId&&(Qe=null,It())};ue.addEventListener("pointerup",vt),ue.addEventListener("pointercancel",vt),De();let qe=()=>{if(Fe){ye+=.016;try{let e=typeof r.getMeterState=="function"?r.getMeterState():null;e&&typeof e=="object"&&(Je=e)}catch{}He===0?bt():He===1?Ae():Lt(),ht++%12===0&&De(),Me=requestAnimationFrame(qe)}};return Me=requestAnimationFrame(qe),S.disconnectGui=()=>{Fe=!1,cancelAnimationFrame(Me),r.removeEventListener("wam-automation",ut)},S}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{Ut as default};
