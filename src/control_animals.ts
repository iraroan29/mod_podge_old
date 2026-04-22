import "frida-il2cpp-bridge";
import { attacking, jumping, moveSpeed, texture, transform } from "./player_wolf_new";
import * as Menu from "./mod_menu";
import * as Pet from "./button_pet";
import { howling } from "./player_howl";

// ---------------------------------------------------------
// Animal Enum
// ---------------------------------------------------------
const controlAnimals: string[] = ["None", "Weak Animals: ", "Attack Animals: ", "Black Tiger", "Snow Guardian", "Monster Insect", "Xenokarce", "Demon"]
export enum Animal {
    None,
    WeakAnimals,
    AttackAnimals,
    BlackTiger,
    SnowGuardian,
    Monster_Insect,
    Xenokarce,
    Demon,
    Size
}

export function getControlAnimalName(animal: Animal){
    if(animal < controlAnimals.length){
        return controlAnimals[animal];
    }
    return "N/A";
}

let currentControlAnimal: Animal = Animal.None;
export function setControlAnimal(animal: Animal){
    currentControlAnimal = animal;
}

export let selectedAnimal: Il2Cpp.Object | null

export function resetAnimal(){
    selectedAnimal = null;
}

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp     = Il2Cpp.domain.assembly("Assembly-CSharp").image;
const PhotonNetwork = AsmCSharp.class("PhotonNetwork");
const Unity         = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const GameObject    = Unity.image.class("UnityEngine.GameObject");
const Texture         = AsmCSharp.class("Player_Texture");

const AnimationModule = Il2Cpp.domain.assembly("UnityEngine.AnimationModule");
const Animator       = AnimationModule.image.class("UnityEngine.Animator");

// Animals / Bosses
const Tiger         = AsmCSharp.class("Attack_Animals_Tiger");
const SnowGuard     = AsmCSharp.class("Attack_Animals_Snow_Wolf_Guardian");
const MonsterInsect = AsmCSharp.class("Monster_Insect");
const MonsterInsectState = MonsterInsect.nested("MONSTER_INSECT_STATE");
const WeakRemote    = AsmCSharp.class("Weak_Animals_Remote");
const WeakAnimals   = AsmCSharp.class("Weak_Animals");
const AttackRemote  = AsmCSharp.class("Attack_Animals_Remote");
const AttackAnimals = AsmCSharp.class("Attack_Animals");
const Xenokarce = AsmCSharp.class("Xenokarce");
const XenokarceState = Xenokarce.nested("XENORARCE_STATE");
const DemonImp = AsmCSharp.class("Demon_Imp_Monster");
const DemonImpState = DemonImp.nested("DEMON");
const DemonStriker = AsmCSharp.class("Demon_Striker");
const DemonStrikerState = DemonStriker.nested("DEMON");
const DemonTank = AsmCSharp.class("Demon_Tank");
const DemonTankState = DemonTank.nested("DEMON");

// function hookAnimator(){
//     // const play = Animator.method("Play", 3).overload("System.String", "System.Int32", );
//     play.implementation = function(name){
//         console.log("Play >> " + name);
//         this.method("Play",1).invoke(name);
//     }
// }

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    TigerHooks();
    WeakAnimalHooks();
    AttackAnimalHooks();
    SnowGuardHooks();
    MonsterInsectHooks();
    XenokarceHooks();
    DemonHooks();
    // hookAnimator();
}

// Tiger Hook Caller
function TigerHooks(){
    hookTigerBossUpdate();
    hookTigerBossDamage();
}

function SnowGuardHooks(){
    hookSnowGuardUpdate();
    hookSnowGuardDamage();
}

function MonsterInsectHooks(){
    hookMIDamage();
    hookMIUpdate();
}

function DemonHooks(){
    hookDemonImpUpdate();
    hookDemonImpDamage();
    hookDemonTankUpdate();
    hookDemonTankDamage();
    hookDemonStrikerUpdate();
    hookDemonStrikerDamage();
}

function XenokarceHooks(){
    hookSharkDamage();
    hookSharkUpdate();
}

function WeakAnimalHooks(){
    hookWeakDamage();
    hookWeakUpdate();
    hookWeakAnimalsRemoteUpdate();
}

function AttackAnimalHooks(){
    hookAttackDamage();
    hookAttackUpdate();
    hookAttackAnimalsRemoteUpdate();
}



// ---------------------------------------------------------
// Tiger Hooks
// ---------------------------------------------------------

function hookTigerBossUpdate() {
    const update = Tiger.method("Update"); // capture once

    update.implementation = function () {
        if (currentControlAnimal == Animal.BlackTiger) {
            // Select one of selected animal types to control
            const thisTigerAnimal = this.method("get_gameObject").invoke() as Il2Cpp.Object;
            const name = (thisTigerAnimal.method("get_name").invoke() as Il2Cpp.String).toString();
            if(selectedAnimal === null && name.includes("Black Tiger")){
                selectedAnimal = this as Il2Cpp.Object;
            }
            if(selectedAnimal?.equals(this)){
                if (transform !== undefined) {
                    const tf = this.field("_transform").value as Il2Cpp.Object;

                    tf.method("set_position").invoke(
                        transform.method("get_position").invoke() as Il2Cpp.Object
                    );
                    tf.method("set_rotation").invoke(
                        transform.method("get_rotation").invoke() as Il2Cpp.Object
                    );

                    if (attacking) {
                        this.method("Set_Animation").invoke(
                            (this.field("attackAnimation").value as Il2Cpp.Array).get(0),
                            1
                        );
                    } else if (moveSpeed < 0.2) {
                        this.method("Set_Animation").invoke(this.field("idleAnimation").value, 1);
                    } else if (moveSpeed < 3) {
                        this.method("Set_Animation").invoke(this.field("walkAnimation").value, 1);
                    } else {
                        this.method("Set_Animation").invoke(this.field("runAnimation").value, 1);
                    }
                }

                this.field("health").value = 0;
                return;
            }
        }
        this.method("Update").invoke();
    };
}
function hookTigerBossDamage() {
    const damage = Tiger.method("Damage");

    damage.implementation = function (damage) {
        // If controlling black tiger
        if((selectedAnimal?.equals(this))) return;
        this.method("Damage").invoke(damage);
    };
}


// ---------------------------------------------------------
// Weak Animal Hooks
// ---------------------------------------------------------

function hookWeakAnimalsRemoteUpdate() {
    const update = WeakRemote.method("Update");

    update.implementation = function () {
        
        if (currentControlAnimal == Animal.WeakAnimals) {
            const thisAnimal = this.field("weak_Animals").value as Il2Cpp.Object;
            if (selectedAnimal?.equals(thisAnimal)) {
                // Prevent Remote script from overriding your control
                const weakAnimView = this.field("_PhotonView").value as Il2Cpp.Object;
                const me = PhotonNetwork.method("get_player").invoke() as Il2Cpp.Object;
                weakAnimView.method("TransferOwnership").invoke(me);
                this.field("isMaster").value = true;
                thisAnimal.field("isControll").value = true;
                return;
            }
        }

        this.method("Update").invoke();
    };
}
function hookWeakUpdate() {
    const update = WeakAnimals.method("Update"); // capture once

    update.implementation = function () {
        if (currentControlAnimal == Animal.WeakAnimals) {
            // Select one of selected animal types to control
            const thisWeakAnimal = this.method("get_gameObject").invoke() as Il2Cpp.Object;
            const name = (thisWeakAnimal.method("get_name").invoke() as Il2Cpp.String).toString();
            if(selectedAnimal === null && name.includes(Pet.getWAName(Menu.selectedWeakAnimal).toString().replaceAll('"', ""))){
                selectedAnimal = this as Il2Cpp.Object;
            }
            if(selectedAnimal?.equals(this)){
                if (transform !== undefined) {
                    ((this.method("get_gameObject").invoke() as Il2Cpp.Object).method("get_transform").invoke() as Il2Cpp.Object).method("set_position")
                            .invoke( transform.method("get_position").invoke() as Il2Cpp.Object );
                    ((this.method("get_gameObject").invoke() as Il2Cpp.Object).method("get_transform").invoke() as Il2Cpp.Object).method("set_rotation")
                        .invoke( transform.method("get_rotation").invoke() as Il2Cpp.Object );

                    if (moveSpeed < 0.2) {
                        this.method("Set_Animation").invoke((this.field("idleAnimation").value as Il2Cpp.Array).get(0),
                        1);
                    } else if (moveSpeed < 3) {
                        this.method("Set_Animation").invoke(this.field("walkAnimation").value, 1);
                    } else {
                        this.method("Set_Animation").invoke(this.field("runAnimation").value, 1);
                    }
                }
                this.field("health").value = 0;
                return;
            }
        }
        // If its not the currently selected animal function as normal
        this.method("Update").invoke();
    };
}
function hookWeakDamage() {
    const damage = WeakAnimals.method("Damage");

    damage.implementation = function (damage) {
        // If its the currently selected animal & the current selection is selected
        if((selectedAnimal?.equals(this))) return;
        this.method("Damage").invoke(damage);
    };
}

// ---------------------------------------------------------
// Attack Animal Hooks
// ---------------------------------------------------------

function hookAttackAnimalsRemoteUpdate() {
    const update = AttackRemote.method("Update");

    update.implementation = function () {
        
        if (currentControlAnimal == Animal.AttackAnimals) {
            const thisAnimal = this.field("attack_Animals").value as Il2Cpp.Object;
            if (selectedAnimal?.equals(thisAnimal)) {
                // Prevent Remote script from overriding your control
                const attackAnimView = this.field("_PhotonView").value as Il2Cpp.Object;
                const me = PhotonNetwork.method("get_player").invoke() as Il2Cpp.Object;
                attackAnimView.method("TransferOwnership").invoke(me);
                this.field("isMaster").value = true;
                thisAnimal.field("isControll").value = true;
                return;
            }
        }

        this.method("Update").invoke();
    };
}
function hookAttackUpdate() {
    const update = AttackAnimals.method("Update"); // capture once

    update.implementation = function () {
        // Select one sheep to control
        if (currentControlAnimal == Animal.AttackAnimals) {
            const thisAttackAnimal = this.method("get_gameObject").invoke() as Il2Cpp.Object;
            const name = (thisAttackAnimal.method("get_name").invoke() as Il2Cpp.String).toString();
            if(selectedAnimal === null && name.includes(Pet.getAAName(Menu.selectedAttackAnimal).toString().replaceAll('"', ""))){
                selectedAnimal = this as Il2Cpp.Object;
            }
            if(selectedAnimal?.equals(this)){
                if (transform !== undefined) {
                    ((this.method("get_gameObject").invoke() as Il2Cpp.Object).method("get_transform").invoke() as Il2Cpp.Object).method("set_position")
                            .invoke( transform.method("get_position").invoke() as Il2Cpp.Object );
                    ((this.method("get_gameObject").invoke() as Il2Cpp.Object).method("get_transform").invoke() as Il2Cpp.Object).method("set_rotation")
                        .invoke( transform.method("get_rotation").invoke() as Il2Cpp.Object );
                    if (attacking) {
                        this.method("Set_Animation").invoke(this.field("attackAnimation").value, 1);
                    }else if (moveSpeed < 0.2) {
                        this.method("Set_Animation").invoke(this.field("idleAnimation").value, 1);
                    } else if (moveSpeed < 3) {
                        this.method("Set_Animation").invoke(this.field("walkAnimation").value, 1);
                    } else {
                        this.method("Set_Animation").invoke(this.field("runAnimation").value, 1);
                    }
                }
                this.field("health").value = 0;
                return;
            }
        }
        // If its not the currently selected animal function as normal
        this.method("Update").invoke();
    };
}
function hookAttackDamage() {
    const damage = AttackAnimals.method("Damage");

    damage.implementation = function (damage) {
        // If its the currently selected animal & the current selection is selected
        if((selectedAnimal?.equals(this))) return;
        this.method("Damage").invoke(damage);
    };
}


// ---------------------------------------------------------
// Snow Guardian Hooks
// ---------------------------------------------------------

function hookSnowGuardUpdate() {
    const update = SnowGuard.method("Update"); // capture once

    update.implementation = function () {
        if (currentControlAnimal == Animal.SnowGuardian) {
            // Select one of selected animal types to control
            const thisSnowGuardAnimal = this.method("get_gameObject").invoke() as Il2Cpp.Object;
            const name = (thisSnowGuardAnimal.method("get_name").invoke() as Il2Cpp.String).toString();
            if(selectedAnimal === null && name.includes("Snow")){
                selectedAnimal = this as Il2Cpp.Object;
            }
            if(selectedAnimal?.equals(this)){
                if (transform !== undefined) {
                    const tf = this.field("_transform").value as Il2Cpp.Object;

                    tf.method("set_position").invoke(
                        transform.method("get_position").invoke() as Il2Cpp.Object
                    );
                    tf.method("set_rotation").invoke(
                        transform.method("get_rotation").invoke() as Il2Cpp.Object
                    );

                    if (attacking) {
                        this.method("Set_Animation").invoke(
                            (this.field("attackAnimation").value as Il2Cpp.Array).get(0),
                            1
                        );
                        
                    } else if(howling){
                        this.method("Set_Animation").invoke(this.field("roarAnimation").value, 1); 
                    } else if(jumping){
                        this.method("Set_Animation").invoke(this.field("jumpAnimation").value, 1); // not working - cant jump when controlling? (height 0 so no jump height to begin with, animation should still be triggered?)
                    } else if (moveSpeed < 0.2) {
                        this.method("Set_Animation").invoke(this.field("idleAnimation").value, 1);
                    } else if (moveSpeed < 3) {
                        this.method("Set_Animation").invoke(this.field("walkAnimation").value, 1);
                    } else {
                        this.method("Set_Animation").invoke(this.field("runAnimation").value, 1);
                    }
                }

                this.field("health").value = 0;
                return;
            }
        }
        
        this.field("health").value = -1;
        this.method<void>("Damage").invoke(1);
        this.method("Update").invoke();
    };
}
function hookSnowGuardDamage() {
    const damage = SnowGuard.method("Damage");

    damage.implementation = function (damage) {
        // If controlling snow guardian
        if((selectedAnimal?.equals(this))) return;
        this.method("Damage").invoke(damage);
    };
}

// ---------------------------------------------------------
// Monster Insect Hooks
// ---------------------------------------------------------

function hookMIUpdate() {
    const update = MonsterInsect.method("Update"); // capture once

    update.implementation = function () {
        if (currentControlAnimal == Animal.Monster_Insect) {
            // Select one of selected animal types to control
            const thisMIAnimal = this.method("get_gameObject").invoke() as Il2Cpp.Object;
            const name = (thisMIAnimal.method("get_name").invoke() as Il2Cpp.String).toString();

            if(selectedAnimal === null && name.includes(Pet.getMIName(Menu.selectedMIAnimal).toString().replaceAll('"', "").replaceAll('Hellgate/Monster_', ""))){
                selectedAnimal = this as Il2Cpp.Object;
                this.field("attackWaitTime").value = 0;
                this.field("attackTime").value = 0;
                this.field("walkWaitTime").value = 0;
                this.field("idleWaitTime").value = 0;
                this.field("roarTime").value = 0;
                this.field("tracking_time").value = 0;

            }
            if(selectedAnimal?.equals(this)){
                if (transform !== undefined) {
                    const go = this.method("get_gameObject").invoke() as Il2Cpp.Object;
                    const tf = go.method("get_transform").invoke() as Il2Cpp.Object;

                    tf.method("set_position").invoke(
                        transform.method("get_position").invoke() as Il2Cpp.Object
                    );
                    tf.method("set_rotation").invoke(
                        transform.method("get_rotation").invoke() as Il2Cpp.Object
                    );

                    if (attacking) {
                        this.field("state").value = MonsterInsectState.field("Attack").value;
                    } else if (moveSpeed < 0.2) {
                        this.field("state").value = MonsterInsectState.field("Idle").value;
                    } else if (moveSpeed < 3) {
                        this.field("state").value = MonsterInsectState.field("Walking").value;
                    } else {
                        this.field("state").value = MonsterInsectState.field("Running").value;
                    }
                    this.method("Check_State").invoke();
                    this.method("Send_Animator").invoke();
                }

                this.field("health").value = 0;
                return;
            }
        }
        this.method("Update").invoke();
    };
}
function hookMIDamage() {
    const damage = MonsterInsect.method("Damage");

    damage.implementation = function (damage) {
        // If controlling snow guardian
        if((selectedAnimal?.equals(this))) return;
        this.method("Damage").invoke(damage);
    };
}



// ---------------------------------------------------------
// Xenokarce Hooks
// ---------------------------------------------------------

function hookSharkUpdate() {
    const update = Xenokarce.method("Update"); // capture once

    update.implementation = function () {
        if (currentControlAnimal == Animal.Xenokarce) {
            // Select one of selected animal types to control
            const thisMIAnimal = this.method("get_gameObject").invoke() as Il2Cpp.Object;
            const name = (thisMIAnimal.method("get_name").invoke() as Il2Cpp.String).toString();
            const xenoName = Pet.getXenoName(Menu.selectedXenoAnimal).toString().replaceAll('"', "").replaceAll('Xenokarce/', "");
            const firstLetter = xenoName.substring(0,1).toUpperCase();
            const remaining = xenoName.substring(1);
            if(selectedAnimal === null && name.includes(firstLetter + remaining)){
                selectedAnimal = this as Il2Cpp.Object;
                this.field("attackWaitTime").value = 0;
                this.field("attackTime").value = 0;
                this.field("walkWaitTime").value = 0;
                this.field("idleWaitTime").value = 0;
                this.field("roarTime").value = 0;
                this.field("tracking_time").value = 0;
            }
            if(selectedAnimal?.equals(this)){
                if (transform !== undefined) {
                    const go = this.method("get_gameObject").invoke() as Il2Cpp.Object;
                    const tf = go.method("get_transform").invoke() as Il2Cpp.Object;

                    tf.method("set_position").invoke(
                        transform.method("get_position").invoke() as Il2Cpp.Object
                    );
                    tf.method("set_rotation").invoke(
                        transform.method("get_rotation").invoke() as Il2Cpp.Object
                    );

                    if (attacking) {
                        this.field("state").value = XenokarceState.field("Attack").value;
                    } else if (moveSpeed < 0.2) {
                        this.field("state").value = XenokarceState.field("Idle").value;
                    } else if (moveSpeed < 3) {
                        this.field("state").value = XenokarceState.field("Walking").value;
                    } else {
                        this.field("state").value = XenokarceState.field("Running").value;
                    }
                    this.method("Check_State").invoke();
                    this.method("Send_Animator").invoke();
                }

                this.field("health").value = 0;
                return;
            }
        }
        this.method("Update").invoke();
    };
}
function hookSharkDamage() {
    const damage = Xenokarce.method("Damage");

    damage.implementation = function (damage) {
        // If controlling snow guardian
        if((selectedAnimal?.equals(this))) return;
        this.method("Damage").invoke(damage);
    };
}

// ---------------------------------------------------------
// Demon Hooks
// ---------------------------------------------------------

function hookDemonImpUpdate() {
    const update = DemonImp.method("Update"); // capture once

    update.implementation = function () {
        if (currentControlAnimal == Animal.Demon && Menu.selectedDemonAnimal == Pet.DemonAnimals.Imp) {
            // Select one of selected animal types to control
            const thisMIAnimal = this.method("get_gameObject").invoke() as Il2Cpp.Object;
            const name = (thisMIAnimal.method("get_name").invoke() as Il2Cpp.String).toString();
            if(selectedAnimal === null && name.includes("Imp")){
                selectedAnimal = this as Il2Cpp.Object;
                this.field("attackWaitTime").value = 0;
                this.field("attackTime").value = 0;
                this.field("walkWaitTime").value = 0;
                this.field("idleWaitTime").value = 0;
                this.field("roarTime").value = 0;
                this.field("tracking_time").value = 0;
            }
            if(selectedAnimal?.equals(this)){
                if (transform !== undefined) {
                    const go = this.method("get_gameObject").invoke() as Il2Cpp.Object;
                    const tf = go.method("get_transform").invoke() as Il2Cpp.Object;

                    tf.method("set_position").invoke(
                        transform.method("get_position").invoke() as Il2Cpp.Object
                    );
                    tf.method("set_rotation").invoke(
                        transform.method("get_rotation").invoke() as Il2Cpp.Object
                    );

                    if (attacking) {
                        this.field("state").value = DemonImpState.field("Attack").value;
                    } else if (moveSpeed < 0.2) {
                        this.field("state").value = DemonImpState.field("Idle").value;
                    } else if (moveSpeed < 3) {
                        this.field("state").value = DemonImpState.field("Walking").value;
                    } else {
                        this.field("state").value = DemonImpState.field("Running").value;
                    }
                    this.method("Check_State").invoke();
                    this.method("Send_Animator").invoke();
                }

                this.field("health").value = 0;
                return;
            }
        }
        this.method("Update").invoke();
    };
}
function hookDemonImpDamage() {
    const damage = DemonImp.method("Damage");

    damage.implementation = function (damage) {
        // If controlling snow guardian
        if((selectedAnimal?.equals(this))) return;
        this.method("Damage").invoke(damage);
    };
}

function hookDemonTankUpdate() {
    const update = DemonTank.method("Update"); // capture once

    update.implementation = function () {
        if (currentControlAnimal == Animal.Demon && Menu.selectedDemonAnimal == Pet.DemonAnimals.Tank) {
            // Select one of selected animal types to control
            const thisMIAnimal = this.method("get_gameObject").invoke() as Il2Cpp.Object;
            const name = (thisMIAnimal.method("get_name").invoke() as Il2Cpp.String).toString();
            if(selectedAnimal === null && name.includes("Tank")){
                selectedAnimal = this as Il2Cpp.Object;
                this.field("attackWaitTime").value = 0;
                this.field("attackTime").value = 0;
                this.field("walkWaitTime").value = 0;
                this.field("idleWaitTime").value = 0;
                this.field("roarTime").value = 0;
                this.field("tracking_time").value = 0;
            }
            if(selectedAnimal?.equals(this)){
                if (transform !== undefined) {
                    const go = this.method("get_gameObject").invoke() as Il2Cpp.Object;
                    const tf = go.method("get_transform").invoke() as Il2Cpp.Object;

                    tf.method("set_position").invoke(
                        transform.method("get_position").invoke() as Il2Cpp.Object
                    );
                    tf.method("set_rotation").invoke(
                        transform.method("get_rotation").invoke() as Il2Cpp.Object
                    );

                    if (attacking) {
                        this.field("state").value = DemonTankState.field("Attack").value;
                    } else if (moveSpeed < 0.2) {
                        this.field("state").value = DemonTankState.field("Idle").value;
                    } else if (moveSpeed < 3) {
                        this.field("state").value = DemonTankState.field("Walking").value;
                    } else {
                        this.field("state").value = DemonTankState.field("Running").value;
                    }
                    this.method("Check_State").invoke();
                    this.method("Send_Animator").invoke();
                }

                this.field("health").value = 0;
                return;
            }
        }
        this.method("Update").invoke();
    };
}
function hookDemonTankDamage() {
    const damage = DemonTank.method("Damage");

    damage.implementation = function (damage) {
        // If controlling snow guardian
        if((selectedAnimal?.equals(this))) return;
        this.method("Damage").invoke(damage);
    };
}

function hookDemonStrikerUpdate() {
    const update = DemonStriker.method("Update"); // capture once

    update.implementation = function () {
        if (currentControlAnimal == Animal.Demon && Menu.selectedDemonAnimal == Pet.DemonAnimals.Striker) {
            // Select one of selected animal types to control
            const thisMIAnimal = this.method("get_gameObject").invoke() as Il2Cpp.Object;
            const name = (thisMIAnimal.method("get_name").invoke() as Il2Cpp.String).toString();
            if(selectedAnimal === null && name.includes("Stri")){
                selectedAnimal = this as Il2Cpp.Object;
                this.field("attackWaitTime").value = 0;
                this.field("attackTime").value = 0;
                this.field("walkWaitTime").value = 0;
                this.field("idleWaitTime").value = 0;
                this.field("roarTime").value = 0;
                this.field("tracking_time").value = 0;
            }
            if(selectedAnimal?.equals(this)){
                if (transform !== undefined) {
                    const go = this.method("get_gameObject").invoke() as Il2Cpp.Object;
                    const tf = go.method("get_transform").invoke() as Il2Cpp.Object;

                    tf.method("set_position").invoke(
                        transform.method("get_position").invoke() as Il2Cpp.Object
                    );
                    tf.method("set_rotation").invoke(
                        transform.method("get_rotation").invoke() as Il2Cpp.Object
                    );

                    if (attacking) {
                        this.method("OnFire").invoke();
                        this.field("state").value = DemonStrikerState.field("Attack").value;
                    } else if (moveSpeed < 0.2) {
                        this.field("state").value = DemonStrikerState.field("Idle").value;
                    } else if (moveSpeed < 3) {
                        this.field("state").value = DemonStrikerState.field("Walking").value;
                    } else {
                        this.field("state").value = DemonStrikerState.field("Running").value;
                    }
                    this.method("Check_State").invoke();
                    this.method("Send_Animator").invoke();
                }

                this.field("health").value = 0;
                return;
            }
        }
        this.method("Update").invoke();
    };
}
function hookDemonStrikerDamage() {
    const damage = DemonStriker.method("Damage");

    damage.implementation = function (damage) {
        // If controlling snow guardian
        if((selectedAnimal?.equals(this))) return;
        this.method("Damage").invoke(damage);
    };
}