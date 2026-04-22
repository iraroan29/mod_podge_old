import "frida-il2cpp-bridge";
import { newInt } from "./rpc_damage";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp      = Il2Cpp.domain.assembly("Assembly-CSharp");
const NetworkingPeer = AsmCSharp.image.class("NetworkingPeer");
const PhotonPlayer   = AsmCSharp.image.class("PhotonPlayer");

// ---------------------------------------------------------
// State
// ---------------------------------------------------------

export let masterClient = false;
export let meID: number;
export let me: Il2Cpp.Object;
export let networking_peer: Il2Cpp.Object;

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookAddNewPlayer();
    // hookOnEvent();
    hookLocalCleanup();
    // hookOpRaiseEvent();
}

// ---------------------------------------------------------
// Public API (with wrapper)
// ---------------------------------------------------------

export function banPlayer(player: Il2Cpp.Object) {
    safeBan(player);
}

// ---------------------------------------------------------
// Wrapper: Safe Ban
// ---------------------------------------------------------

function safeBan(player: Il2Cpp.Object) {

    // Ensure peer exists
    if (!networking_peer) {
        // console.log("[banPlayer] networking_peer not ready");
        return;
    }

    // Ensure player exists
    if (!player) {
        // console.log("[banPlayer] invalid player");
        return;
    }

    // Ensure player has ID
    const id = player.method<number>("get_ID").invoke();
    if (typeof id !== "number") {
        // console.log("[banPlayer] player has no valid ID");
        return;
    }

    // Perform ban
    try {
        networking_peer.method("RemovePlayer").invoke(id, player);
        // console.log("[banPlayer] removed player:", id);
    } catch (e) {
        // console.log("[banPlayer] error:", e);
    }
}

// ---------------------------------------------------------
// Hook: NetworkingPeer.AddNewPlayer
// ---------------------------------------------------------

function hookAddNewPlayer() {
    const addNewPlayer = NetworkingPeer.method("AddNewPlayer");

    addNewPlayer.implementation = function (ID, player) {
        
        // Call original
        this.method<void>("AddNewPlayer").invoke(ID, player);

        // Local player reference
        me = this.method<Il2Cpp.Object>("get_LocalPlayer").invoke();
        const myID = me.method<number>("get_ID").invoke();
        meID = myID;
        
        // console.log("ME: " + myID + " Player: " + ID);
        // Master client logic
        const currentMasterID = this.method<number>("get_mMasterClientId").invoke();
        if (myID !== currentMasterID) {
            this.method<boolean>("SetMasterClient").invoke(myID, true);
            masterClient = true;
        }

        // Store peer reference
        networking_peer = this as Il2Cpp.Object;
    };
}

function hookOnEvent() {
    const onEvent = NetworkingPeer.method("OnEvent");
    onEvent.implementation = function(eventData){
        const code = (eventData as Il2Cpp.Object).field("Code").value;
        const actorNum = (eventData as Il2Cpp.Object).method("get_Item").invoke(254) as Il2Cpp.Object;
        const Parameters = (eventData as Il2Cpp.Object).field("Parameters").value as Il2Cpp.Object;
        if(code as number == 230){
            return;
        }
        if(code as number != 201 && code as number!= 206){
            console.log("OnEvent:");
            console.log("code >> " + code + " actorNum >> " + actorNum);
            const enumerator = Parameters.method("GetEnumerator").invoke() as Il2Cpp.Object;
            while(enumerator.method("MoveNext").invoke()){
                const current = enumerator.method("get_Current").invoke() as Il2Cpp.Object;

                // 4. Extract the Key and Value from the current entry
                //    (Adjust types based on your specific TKey and TValue)
                const key = current.method("get_Key").invoke(); // e.g., an int
                const value = current.method("get_Value").invoke(); // e.g., an Il2Cpp.String or other type
                if(key as number != 254)
                    console.log(`Key: ${key}, Value: ${value}`);
            }
        }
        this.method("OnEvent").invoke(eventData);
    }
}

function hookLocalCleanup(){
    const onCleanUp = NetworkingPeer.method("LocalCleanupAnythingInstantiated");
    onCleanUp.implementation = function(destroyInstGO){
        
    }
}

function hookOpRaiseEvent(){
    const raiseEvent = NetworkingPeer.method("OpRaiseEvent");
    raiseEvent.implementation = function(eventCode, customEventContent, sendReliable, raiseEventOptions){
        console.log("OpRaiseEvent:");
        console.log("EventCode >> " + eventCode + "customEC >> " + customEventContent + "sendR >> "  + sendReliable + "reo >> " + raiseEventOptions);
        this.method("OpRaiseEvent").invoke(eventCode, customEventContent, sendReliable, raiseEventOptions);
    }
}
