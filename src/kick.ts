
const Unity          = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const GameObject     = Unity.image.class("UnityEngine.GameObject");


const AsmCSharp      = Il2Cpp.domain.assembly("Assembly-CSharp");
const PhotonView     = AsmCSharp.image.class("PhotonView");
const PhotonNetwork  = AsmCSharp.image.class("PhotonNetwork");

export function kick(){
    // Find all wolves
    const players = GameObject
        .method("FindGameObjectsWithTag")
        .invoke(Il2Cpp.string("EnemyWolf")) as Il2Cpp.Array;

    // for(const method of PhotonNetwork.methods){
    //     console.log(method);
    // }
    for(const player of players){
        // console.log(player);
        PhotonNetwork.method("Destroy").overload("UnityEngine.GameObject").invoke(player);
    }
    
}