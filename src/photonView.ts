import "frida-il2cpp-bridge";
import { networking_peer } from "./networking_peer";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
const PhotonViewCls  = AsmCSharp.image.class("PhotonView");

const SystemObject   = Il2Cpp.corlib.class("System.Object");

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookMCSwitch();
    hookRPCTarget();
    // hookSetScale(); // Changes everyone else's size
}

function hookMCSwitch(){
    const mcSwitch = PhotonViewCls.method("OnMasterClientSwitched");
    mcSwitch.implementation = function(newMC){
        if(networking_peer){
            const me = networking_peer.method("get_LocalPlayer").invoke() as Il2Cpp.Object;
            if(!me.method("Equals").overload("PhotonPlayer").invoke(newMC)){
                networking_peer.method<boolean>("SetMasterClient").invoke(me.method("get_ID").invoke() as number, true);
            }
        }
        
    }
}

function hookRPCTarget(){
    const rpc = PhotonViewCls.method("RPC").overload("System.String", "PhotonTargets", "System.Object[]");
    rpc.implementation = function(methodName, targets, parameters){
        const paramArray = parameters as Il2Cpp.Array;
        if(paramArray.length == 1){
            const orig = paramArray.get(0) as Il2Cpp.String
            if(orig.toString().includes("WARNING")){
                const paramObjArray = Il2Cpp.array(SystemObject, [
                    Il2Cpp.string("[b][ff0000][WARNING][ffffff][/b]" + orig.toString().split("]").at(1))
                ]);
                this.method("RPC").overload("System.String", "PhotonTargets", "System.Object[]").invoke(methodName, targets, paramObjArray)
                return;
            }

        }
        this.method("RPC").overload("System.String", "PhotonTargets", "System.Object[]").invoke(methodName, targets, parameters);
        
    }
}