import "frida-il2cpp-bridge";
import { BannerMessage } from "./chat_input";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp      = Il2Cpp.domain.assembly("Assembly-CSharp");
const PhotonNetwork = AsmCSharp.image.class("PhotonNetwork");

// ---------------------------------------------------------
// State
// ---------------------------------------------------------


// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookLoadLvlStr();
    hookLoadLvlNum();
    hookLeaveRoom();
    hookJoinRoom1();
}

function hookLoadLvlStr(){
    const LoadLevel = PhotonNetwork.method("LoadLevel").overload("System.String");
    LoadLevel.implementation = function(levelName){
        BannerMessage("Someone tried kicking >> " + levelName, true);
        // this.method("LoadLevel").overload("System.String").invoke(levelName);
    }
}

function hookLoadLvlNum(){
    const LoadLevel = PhotonNetwork.method("LoadLevel").overload("System.Int32");
    LoadLevel.implementation = function(levelNumber){
        // BannerMessage("Someone tried kicking >> " + levelNumber, true);
        // this.method("LoadLevel").overload("System.Int32").invoke(levelNumber);
    }
}

function hookJoinRoom1(){
    const LoadLevel = PhotonNetwork.method("JoinRoom").overload("System.String");
    LoadLevel.implementation = function(roomName){
        // console.log("JoinRoom >> " + roomName);
        this.method("JoinRoom").overload("System.String").invoke(roomName);
    }
}

function hookLeaveRoom(){
    const LoadLevel = PhotonNetwork.method("LeaveRoom");
    LoadLevel.implementation = function(becomeInactive){
        // console.log("LeaveRoom >> " + becomeInactive);
        //this.method("LeaveRoom").invoke(becomeInactive);
    }
}