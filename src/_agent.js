📦
486282 /index.js
✄
// ../node_modules/frida-il2cpp-bridge/dist/index.js
var __decorate = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var Il2Cpp2;
(function(Il2Cpp3) {
  Il2Cpp3.application = {
    /**
     * Gets the data path name of the current application, e.g.
     * `/data/emulated/0/Android/data/com.example.application/files`
     * on Android.
     *
     * **This information is not guaranteed to exist.**
     *
     * ```ts
     * Il2Cpp.perform(() => {
     *     // prints /data/emulated/0/Android/data/com.example.application/files
     *     console.log(Il2Cpp.application.dataPath);
     * });
     * ```
     */
    get dataPath() {
      return unityEngineCall("get_persistentDataPath");
    },
    /**
     * Gets the identifier name of the current application, e.g.
     * `com.example.application` on Android.
     *
     * In case the identifier cannot be retrieved, the main module name is
     * returned instead, which typically is the process name.
     *
     * ```ts
     * Il2Cpp.perform(() => {
     *     // prints com.example.application
     *     console.log(Il2Cpp.application.identifier);
     * });
     * ```
     */
    get identifier() {
      return unityEngineCall("get_identifier") ?? unityEngineCall("get_bundleIdentifier") ?? Process.mainModule.name;
    },
    /**
     * Gets the version name of the current application, e.g. `4.12.8`.
     *
     * In case the version cannot be retrieved, an hash of the IL2CPP
     * module is returned instead.
     *
     * ```ts
     * Il2Cpp.perform(() => {
     *     // prints 4.12.8
     *     console.log(Il2Cpp.application.version);
     * });
     * ```
     */
    get version() {
      return unityEngineCall("get_version") ?? exportsHash(Il2Cpp3.module).toString(16);
    }
  };
  getter(Il2Cpp3, "unityVersion", () => {
    try {
      const unityVersion = Il2Cpp3.$config.unityVersion ?? unityEngineCall("get_unityVersion");
      if (unityVersion != null) {
        return unityVersion;
      }
    } catch (_) {
    }
    const searchPattern = "69 6c 32 63 70 70";
    for (const range of Il2Cpp3.module.enumerateRanges("r--").concat(Process.getRangeByAddress(Il2Cpp3.module.base))) {
      for (let { address } of Memory.scanSync(range.base, range.size, searchPattern)) {
        while (address.readU8() != 0) {
          address = address.sub(1);
        }
        const match = UnityVersion.find(address.add(1).readCString());
        if (match != void 0) {
          return match;
        }
      }
    }
    raise("couldn't determine the Unity version, please specify it manually");
  }, lazy);
  getter(Il2Cpp3, "unityVersionIsBelow201830", () => {
    return UnityVersion.lt(Il2Cpp3.unityVersion, "2018.3.0");
  }, lazy);
  getter(Il2Cpp3, "unityVersionIsBelow202120", () => {
    return UnityVersion.lt(Il2Cpp3.unityVersion, "2021.2.0");
  }, lazy);
  function unityEngineCall(method) {
    const handle = Il2Cpp3.exports.resolveInternalCall(Memory.allocUtf8String("UnityEngine.Application::" + method));
    const nativeFunction = new NativeFunction(handle, "pointer", []);
    return nativeFunction.isNull() ? null : new Il2Cpp3.String(nativeFunction()).asNullable()?.content ?? null;
  }
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  function boxed(value, type) {
    const mapping = {
      int8: "System.SByte",
      uint8: "System.Byte",
      int16: "System.Int16",
      uint16: "System.UInt16",
      int32: "System.Int32",
      uint32: "System.UInt32",
      int64: "System.Int64",
      uint64: "System.UInt64",
      char: "System.Char",
      intptr: "System.IntPtr",
      uintptr: "System.UIntPtr"
    };
    const className = typeof value == "boolean" ? "System.Boolean" : typeof value == "number" ? mapping[type ?? "int32"] : value instanceof Int64 ? "System.Int64" : value instanceof UInt64 ? "System.UInt64" : value instanceof NativePointer ? mapping[type ?? "intptr"] : raise(`Cannot create boxed primitive using value of type '${typeof value}'`);
    const object = Il2Cpp3.corlib.class(className ?? raise(`Unknown primitive type name '${type}'`)).alloc();
    (object.tryField("m_value") ?? object.tryField("_pointer") ?? raise(`Could not find primitive field in class '${className}'`)).value = value;
    return object;
  }
  Il2Cpp3.boxed = boxed;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  Il2Cpp3.$config = {
    moduleName: void 0,
    unityVersion: void 0,
    exports: void 0
  };
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  function dump(fileName, path) {
    fileName = fileName ?? `${Il2Cpp3.application.identifier}_${Il2Cpp3.application.version}.cs`;
    path = path ?? Il2Cpp3.application.dataPath ?? Process.getCurrentDir();
    createDirectoryRecursively(path);
    const destination = `${path}/${fileName}`;
    const file = new File(destination, "w");
    for (const assembly of Il2Cpp3.domain.assemblies) {
      inform(`dumping ${assembly.name}...`);
      for (const klass of assembly.image.classes) {
        file.write(`${klass}

`);
      }
    }
    file.flush();
    file.close();
    ok(`dump saved to ${destination}`);
    showDeprecationNotice();
  }
  Il2Cpp3.dump = dump;
  function dumpTree(path, ignoreAlreadyExistingDirectory = false) {
    path = path ?? `${Il2Cpp3.application.dataPath ?? Process.getCurrentDir()}/${Il2Cpp3.application.identifier}_${Il2Cpp3.application.version}`;
    if (!ignoreAlreadyExistingDirectory && directoryExists(path)) {
      raise(`directory ${path} already exists - pass ignoreAlreadyExistingDirectory = true to skip this check`);
    }
    for (const assembly of Il2Cpp3.domain.assemblies) {
      inform(`dumping ${assembly.name}...`);
      const destination = `${path}/${assembly.name.replaceAll(".", "/")}.cs`;
      createDirectoryRecursively(destination.substring(0, destination.lastIndexOf("/")));
      const file = new File(destination, "w");
      for (const klass of assembly.image.classes) {
        file.write(`${klass}

`);
      }
      file.flush();
      file.close();
    }
    ok(`dump saved to ${path}`);
    showDeprecationNotice();
  }
  Il2Cpp3.dumpTree = dumpTree;
  function directoryExists(path) {
    return Il2Cpp3.corlib.class("System.IO.Directory").method("Exists").invoke(Il2Cpp3.string(path));
  }
  function createDirectoryRecursively(path) {
    Il2Cpp3.corlib.class("System.IO.Directory").method("CreateDirectory").invoke(Il2Cpp3.string(path));
  }
  function showDeprecationNotice() {
    warn("this api will be removed in a future release, please use `npx frida-il2cpp-bridge dump` instead");
  }
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  function installExceptionListener(targetThread = "current") {
    const currentThread = Il2Cpp3.exports.threadGetCurrent();
    return Interceptor.attach(Il2Cpp3.module.getExportByName("__cxa_throw"), function(args) {
      if (targetThread == "current" && !Il2Cpp3.exports.threadGetCurrent().equals(currentThread)) {
        return;
      }
      inform(new Il2Cpp3.Object(args[0].readPointer()));
    });
  }
  Il2Cpp3.installExceptionListener = installExceptionListener;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  Il2Cpp3.exports = {
    get alloc() {
      return r("il2cpp_alloc", "pointer", ["size_t"]);
    },
    get arrayGetLength() {
      return r("il2cpp_array_length", "uint32", ["pointer"]);
    },
    get arrayNew() {
      return r("il2cpp_array_new", "pointer", ["pointer", "uint32"]);
    },
    get assemblyGetImage() {
      return r("il2cpp_assembly_get_image", "pointer", ["pointer"]);
    },
    get classForEach() {
      return r("il2cpp_class_for_each", "void", ["pointer", "pointer"]);
    },
    get classFromName() {
      return r("il2cpp_class_from_name", "pointer", ["pointer", "pointer", "pointer"]);
    },
    get classFromObject() {
      return r("il2cpp_class_from_system_type", "pointer", ["pointer"]);
    },
    get classGetArrayClass() {
      return r("il2cpp_array_class_get", "pointer", ["pointer", "uint32"]);
    },
    get classGetArrayElementSize() {
      return r("il2cpp_class_array_element_size", "int", ["pointer"]);
    },
    get classGetAssemblyName() {
      return r("il2cpp_class_get_assemblyname", "pointer", ["pointer"]);
    },
    get classGetBaseType() {
      return r("il2cpp_class_enum_basetype", "pointer", ["pointer"]);
    },
    get classGetDeclaringType() {
      return r("il2cpp_class_get_declaring_type", "pointer", ["pointer"]);
    },
    get classGetElementClass() {
      return r("il2cpp_class_get_element_class", "pointer", ["pointer"]);
    },
    get classGetFieldFromName() {
      return r("il2cpp_class_get_field_from_name", "pointer", ["pointer", "pointer"]);
    },
    get classGetFields() {
      return r("il2cpp_class_get_fields", "pointer", ["pointer", "pointer"]);
    },
    get classGetFlags() {
      return r("il2cpp_class_get_flags", "int", ["pointer"]);
    },
    get classGetImage() {
      return r("il2cpp_class_get_image", "pointer", ["pointer"]);
    },
    get classGetInstanceSize() {
      return r("il2cpp_class_instance_size", "int32", ["pointer"]);
    },
    get classGetInterfaces() {
      return r("il2cpp_class_get_interfaces", "pointer", ["pointer", "pointer"]);
    },
    get classGetMethodFromName() {
      return r("il2cpp_class_get_method_from_name", "pointer", ["pointer", "pointer", "int"]);
    },
    get classGetMethods() {
      return r("il2cpp_class_get_methods", "pointer", ["pointer", "pointer"]);
    },
    get classGetName() {
      return r("il2cpp_class_get_name", "pointer", ["pointer"]);
    },
    get classGetNamespace() {
      return r("il2cpp_class_get_namespace", "pointer", ["pointer"]);
    },
    get classGetNestedClasses() {
      return r("il2cpp_class_get_nested_types", "pointer", ["pointer", "pointer"]);
    },
    get classGetParent() {
      return r("il2cpp_class_get_parent", "pointer", ["pointer"]);
    },
    get classGetStaticFieldData() {
      return r("il2cpp_class_get_static_field_data", "pointer", ["pointer"]);
    },
    get classGetValueTypeSize() {
      return r("il2cpp_class_value_size", "int32", ["pointer", "pointer"]);
    },
    get classGetType() {
      return r("il2cpp_class_get_type", "pointer", ["pointer"]);
    },
    get classHasReferences() {
      return r("il2cpp_class_has_references", "bool", ["pointer"]);
    },
    get classInitialize() {
      return r("il2cpp_runtime_class_init", "void", ["pointer"]);
    },
    get classIsAbstract() {
      return r("il2cpp_class_is_abstract", "bool", ["pointer"]);
    },
    get classIsAssignableFrom() {
      return r("il2cpp_class_is_assignable_from", "bool", ["pointer", "pointer"]);
    },
    get classIsBlittable() {
      return r("il2cpp_class_is_blittable", "bool", ["pointer"]);
    },
    get classIsEnum() {
      return r("il2cpp_class_is_enum", "bool", ["pointer"]);
    },
    get classIsGeneric() {
      return r("il2cpp_class_is_generic", "bool", ["pointer"]);
    },
    get classIsInflated() {
      return r("il2cpp_class_is_inflated", "bool", ["pointer"]);
    },
    get classIsInterface() {
      return r("il2cpp_class_is_interface", "bool", ["pointer"]);
    },
    get classIsSubclassOf() {
      return r("il2cpp_class_is_subclass_of", "bool", ["pointer", "pointer", "bool"]);
    },
    get classIsValueType() {
      return r("il2cpp_class_is_valuetype", "bool", ["pointer"]);
    },
    get domainGetAssemblyFromName() {
      return r("il2cpp_domain_assembly_open", "pointer", ["pointer", "pointer"]);
    },
    get domainGet() {
      return r("il2cpp_domain_get", "pointer", []);
    },
    get domainGetAssemblies() {
      return r("il2cpp_domain_get_assemblies", "pointer", ["pointer", "pointer"]);
    },
    get fieldGetClass() {
      return r("il2cpp_field_get_parent", "pointer", ["pointer"]);
    },
    get fieldGetFlags() {
      return r("il2cpp_field_get_flags", "int", ["pointer"]);
    },
    get fieldGetName() {
      return r("il2cpp_field_get_name", "pointer", ["pointer"]);
    },
    get fieldGetOffset() {
      return r("il2cpp_field_get_offset", "int32", ["pointer"]);
    },
    get fieldGetStaticValue() {
      return r("il2cpp_field_static_get_value", "void", ["pointer", "pointer"]);
    },
    get fieldGetType() {
      return r("il2cpp_field_get_type", "pointer", ["pointer"]);
    },
    get fieldSetStaticValue() {
      return r("il2cpp_field_static_set_value", "void", ["pointer", "pointer"]);
    },
    get free() {
      return r("il2cpp_free", "void", ["pointer"]);
    },
    get gcCollect() {
      return r("il2cpp_gc_collect", "void", ["int"]);
    },
    get gcCollectALittle() {
      return r("il2cpp_gc_collect_a_little", "void", []);
    },
    get gcDisable() {
      return r("il2cpp_gc_disable", "void", []);
    },
    get gcEnable() {
      return r("il2cpp_gc_enable", "void", []);
    },
    get gcGetHeapSize() {
      return r("il2cpp_gc_get_heap_size", "int64", []);
    },
    get gcGetMaxTimeSlice() {
      return r("il2cpp_gc_get_max_time_slice_ns", "int64", []);
    },
    get gcGetUsedSize() {
      return r("il2cpp_gc_get_used_size", "int64", []);
    },
    get gcHandleGetTarget() {
      return r("il2cpp_gchandle_get_target", "pointer", ["uint32"]);
    },
    get gcHandleFree() {
      return r("il2cpp_gchandle_free", "void", ["uint32"]);
    },
    get gcHandleNew() {
      return r("il2cpp_gchandle_new", "uint32", ["pointer", "bool"]);
    },
    get gcHandleNewWeakRef() {
      return r("il2cpp_gchandle_new_weakref", "uint32", ["pointer", "bool"]);
    },
    get gcIsDisabled() {
      return r("il2cpp_gc_is_disabled", "bool", []);
    },
    get gcIsIncremental() {
      return r("il2cpp_gc_is_incremental", "bool", []);
    },
    get gcSetMaxTimeSlice() {
      return r("il2cpp_gc_set_max_time_slice_ns", "void", ["int64"]);
    },
    get gcStartIncrementalCollection() {
      return r("il2cpp_gc_start_incremental_collection", "void", []);
    },
    get gcStartWorld() {
      return r("il2cpp_start_gc_world", "void", []);
    },
    get gcStopWorld() {
      return r("il2cpp_stop_gc_world", "void", []);
    },
    get getCorlib() {
      return r("il2cpp_get_corlib", "pointer", []);
    },
    get imageGetAssembly() {
      return r("il2cpp_image_get_assembly", "pointer", ["pointer"]);
    },
    get imageGetClass() {
      return r("il2cpp_image_get_class", "pointer", ["pointer", "uint"]);
    },
    get imageGetClassCount() {
      return r("il2cpp_image_get_class_count", "uint32", ["pointer"]);
    },
    get imageGetName() {
      return r("il2cpp_image_get_name", "pointer", ["pointer"]);
    },
    get initialize() {
      return r("il2cpp_init", "void", ["pointer"]);
    },
    get livenessAllocateStruct() {
      return r("il2cpp_unity_liveness_allocate_struct", "pointer", ["pointer", "int", "pointer", "pointer", "pointer"]);
    },
    get livenessCalculationBegin() {
      return r("il2cpp_unity_liveness_calculation_begin", "pointer", ["pointer", "int", "pointer", "pointer", "pointer", "pointer"]);
    },
    get livenessCalculationEnd() {
      return r("il2cpp_unity_liveness_calculation_end", "void", ["pointer"]);
    },
    get livenessCalculationFromStatics() {
      return r("il2cpp_unity_liveness_calculation_from_statics", "void", ["pointer"]);
    },
    get livenessFinalize() {
      return r("il2cpp_unity_liveness_finalize", "void", ["pointer"]);
    },
    get livenessFreeStruct() {
      return r("il2cpp_unity_liveness_free_struct", "void", ["pointer"]);
    },
    get memorySnapshotCapture() {
      return r("il2cpp_capture_memory_snapshot", "pointer", []);
    },
    get memorySnapshotFree() {
      return r("il2cpp_free_captured_memory_snapshot", "void", ["pointer"]);
    },
    get memorySnapshotGetClasses() {
      return r("il2cpp_memory_snapshot_get_classes", "pointer", ["pointer", "pointer"]);
    },
    get memorySnapshotGetObjects() {
      return r("il2cpp_memory_snapshot_get_objects", "pointer", ["pointer", "pointer"]);
    },
    get methodGetClass() {
      return r("il2cpp_method_get_class", "pointer", ["pointer"]);
    },
    get methodGetFlags() {
      return r("il2cpp_method_get_flags", "uint32", ["pointer", "pointer"]);
    },
    get methodGetName() {
      return r("il2cpp_method_get_name", "pointer", ["pointer"]);
    },
    get methodGetObject() {
      return r("il2cpp_method_get_object", "pointer", ["pointer", "pointer"]);
    },
    get methodGetParameterCount() {
      return r("il2cpp_method_get_param_count", "uint8", ["pointer"]);
    },
    get methodGetParameterName() {
      return r("il2cpp_method_get_param_name", "pointer", ["pointer", "uint32"]);
    },
    get methodGetParameters() {
      return r("il2cpp_method_get_parameters", "pointer", ["pointer", "pointer"]);
    },
    get methodGetParameterType() {
      return r("il2cpp_method_get_param", "pointer", ["pointer", "uint32"]);
    },
    get methodGetReturnType() {
      return r("il2cpp_method_get_return_type", "pointer", ["pointer"]);
    },
    get methodIsGeneric() {
      return r("il2cpp_method_is_generic", "bool", ["pointer"]);
    },
    get methodIsInflated() {
      return r("il2cpp_method_is_inflated", "bool", ["pointer"]);
    },
    get methodIsInstance() {
      return r("il2cpp_method_is_instance", "bool", ["pointer"]);
    },
    get monitorEnter() {
      return r("il2cpp_monitor_enter", "void", ["pointer"]);
    },
    get monitorExit() {
      return r("il2cpp_monitor_exit", "void", ["pointer"]);
    },
    get monitorPulse() {
      return r("il2cpp_monitor_pulse", "void", ["pointer"]);
    },
    get monitorPulseAll() {
      return r("il2cpp_monitor_pulse_all", "void", ["pointer"]);
    },
    get monitorTryEnter() {
      return r("il2cpp_monitor_try_enter", "bool", ["pointer", "uint32"]);
    },
    get monitorTryWait() {
      return r("il2cpp_monitor_try_wait", "bool", ["pointer", "uint32"]);
    },
    get monitorWait() {
      return r("il2cpp_monitor_wait", "void", ["pointer"]);
    },
    get objectGetClass() {
      return r("il2cpp_object_get_class", "pointer", ["pointer"]);
    },
    get objectGetVirtualMethod() {
      return r("il2cpp_object_get_virtual_method", "pointer", ["pointer", "pointer"]);
    },
    get objectInitialize() {
      return r("il2cpp_runtime_object_init_exception", "void", ["pointer", "pointer"]);
    },
    get objectNew() {
      return r("il2cpp_object_new", "pointer", ["pointer"]);
    },
    get objectGetSize() {
      return r("il2cpp_object_get_size", "uint32", ["pointer"]);
    },
    get objectUnbox() {
      return r("il2cpp_object_unbox", "pointer", ["pointer"]);
    },
    get resolveInternalCall() {
      return r("il2cpp_resolve_icall", "pointer", ["pointer"]);
    },
    get stringGetChars() {
      return r("il2cpp_string_chars", "pointer", ["pointer"]);
    },
    get stringGetLength() {
      return r("il2cpp_string_length", "int32", ["pointer"]);
    },
    get stringNew() {
      return r("il2cpp_string_new", "pointer", ["pointer"]);
    },
    get valueTypeBox() {
      return r("il2cpp_value_box", "pointer", ["pointer", "pointer"]);
    },
    get threadAttach() {
      return r("il2cpp_thread_attach", "pointer", ["pointer"]);
    },
    get threadDetach() {
      return r("il2cpp_thread_detach", "void", ["pointer"]);
    },
    get threadGetAttachedThreads() {
      return r("il2cpp_thread_get_all_attached_threads", "pointer", ["pointer"]);
    },
    get threadGetCurrent() {
      return r("il2cpp_thread_current", "pointer", []);
    },
    get threadIsVm() {
      return r("il2cpp_is_vm_thread", "bool", ["pointer"]);
    },
    get typeEquals() {
      return r("il2cpp_type_equals", "bool", ["pointer", "pointer"]);
    },
    get typeGetClass() {
      return r("il2cpp_class_from_type", "pointer", ["pointer"]);
    },
    get typeGetName() {
      return r("il2cpp_type_get_name", "pointer", ["pointer"]);
    },
    get typeGetObject() {
      return r("il2cpp_type_get_object", "pointer", ["pointer"]);
    },
    get typeGetTypeEnum() {
      return r("il2cpp_type_get_type", "int", ["pointer"]);
    }
  };
  decorate(Il2Cpp3.exports, lazy);
  getter(Il2Cpp3, "memorySnapshotExports", () => new CModule("#include <stdint.h>\n#include <string.h>\n\ntypedef struct Il2CppManagedMemorySnapshot Il2CppManagedMemorySnapshot;\ntypedef struct Il2CppMetadataType Il2CppMetadataType;\n\nstruct Il2CppManagedMemorySnapshot\n{\n  struct Il2CppManagedHeap\n  {\n    uint32_t section_count;\n    void * sections;\n  } heap;\n  struct Il2CppStacks\n  {\n    uint32_t stack_count;\n    void * stacks;\n  } stacks;\n  struct Il2CppMetadataSnapshot\n  {\n    uint32_t type_count;\n    Il2CppMetadataType * types;\n  } metadata_snapshot;\n  struct Il2CppGCHandles\n  {\n    uint32_t tracked_object_count;\n    void ** pointers_to_objects;\n  } gc_handles;\n  struct Il2CppRuntimeInformation\n  {\n    uint32_t pointer_size;\n    uint32_t object_header_size;\n    uint32_t array_header_size;\n    uint32_t array_bounds_offset_in_header;\n    uint32_t array_size_offset_in_header;\n    uint32_t allocation_granularity;\n  } runtime_information;\n  void * additional_user_information;\n};\n\nstruct Il2CppMetadataType\n{\n  uint32_t flags;\n  void * fields;\n  uint32_t field_count;\n  uint32_t statics_size;\n  uint8_t * statics;\n  uint32_t base_or_element_type_index;\n  char * name;\n  const char * assembly_name;\n  uint64_t type_info_address;\n  uint32_t size;\n};\n\nuintptr_t\nil2cpp_memory_snapshot_get_classes (\n    const Il2CppManagedMemorySnapshot * snapshot, Il2CppMetadataType ** iter)\n{\n  const int zero = 0;\n  const void * null = 0;\n\n  if (iter != NULL && snapshot->metadata_snapshot.type_count > zero)\n  {\n    if (*iter == null)\n    {\n      *iter = snapshot->metadata_snapshot.types;\n      return (uintptr_t) (*iter)->type_info_address;\n    }\n    else\n    {\n      Il2CppMetadataType * metadata_type = *iter + 1;\n\n      if (metadata_type < snapshot->metadata_snapshot.types +\n                              snapshot->metadata_snapshot.type_count)\n      {\n        *iter = metadata_type;\n        return (uintptr_t) (*iter)->type_info_address;\n      }\n    }\n  }\n  return 0;\n}\n\nvoid **\nil2cpp_memory_snapshot_get_objects (\n    const Il2CppManagedMemorySnapshot * snapshot, uint32_t * size)\n{\n  *size = snapshot->gc_handles.tracked_object_count;\n  return snapshot->gc_handles.pointers_to_objects;\n}\n"), lazy);
  function r(exportName, retType, argTypes) {
    const handle = Il2Cpp3.$config.exports?.[exportName]?.() ?? Il2Cpp3.module.findExportByName(exportName) ?? Il2Cpp3.memorySnapshotExports[exportName];
    const target = new NativeFunction(handle ?? NULL, retType, argTypes);
    return target.isNull() ? new Proxy(target, {
      get(value, name2) {
        const property = value[name2];
        return typeof property === "function" ? property.bind(value) : property;
      },
      apply() {
        if (handle == null) {
          raise(`couldn't resolve export ${exportName}`);
        } else if (handle.isNull()) {
          raise(`export ${exportName} points to NULL IL2CPP library has likely been stripped, obfuscated, or customized`);
        }
      }
    }) : target;
  }
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  function is(klass) {
    return (element) => {
      if (element instanceof Il2Cpp3.Class) {
        return klass.isAssignableFrom(element);
      } else {
        return klass.isAssignableFrom(element.class);
      }
    };
  }
  Il2Cpp3.is = is;
  function isExactly(klass) {
    return (element) => {
      if (element instanceof Il2Cpp3.Class) {
        return element.equals(klass);
      } else {
        return element.class.equals(klass);
      }
    };
  }
  Il2Cpp3.isExactly = isExactly;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  Il2Cpp3.gc = {
    /**
     * Gets the heap size in bytes.
     */
    get heapSize() {
      return Il2Cpp3.exports.gcGetHeapSize();
    },
    /**
     * Determines whether the garbage collector is enabled.
     */
    get isEnabled() {
      return !Il2Cpp3.exports.gcIsDisabled();
    },
    /**
     * Determines whether the garbage collector is incremental
     * ([source](https://docs.unity3d.com/Manual/performance-incremental-garbage-collection.html)).
     */
    get isIncremental() {
      return !!Il2Cpp3.exports.gcIsIncremental();
    },
    /**
     * Gets the number of nanoseconds the garbage collector can spend in a
     * collection step.
     */
    get maxTimeSlice() {
      return Il2Cpp3.exports.gcGetMaxTimeSlice();
    },
    /**
     * Gets the used heap size in bytes.
     */
    get usedHeapSize() {
      return Il2Cpp3.exports.gcGetUsedSize();
    },
    /**
     * Enables or disables the garbage collector.
     */
    set isEnabled(value) {
      value ? Il2Cpp3.exports.gcEnable() : Il2Cpp3.exports.gcDisable();
    },
    /**
     *  Sets the number of nanoseconds the garbage collector can spend in
     * a collection step.
     */
    set maxTimeSlice(nanoseconds) {
      Il2Cpp3.exports.gcSetMaxTimeSlice(nanoseconds);
    },
    /**
     * Returns the heap allocated objects of the specified class. \
     * This variant reads GC descriptors.
     */
    choose(klass) {
      const matches = [];
      const callback = (objects, size) => {
        for (let i = 0; i < size; i++) {
          matches.push(new Il2Cpp3.Object(objects.add(i * Process.pointerSize).readPointer()));
        }
      };
      const chooseCallback = new NativeCallback(callback, "void", ["pointer", "int", "pointer"]);
      if (Il2Cpp3.unityVersionIsBelow202120) {
        const onWorld = new NativeCallback(() => {
        }, "void", []);
        const state = Il2Cpp3.exports.livenessCalculationBegin(klass, 0, chooseCallback, NULL, onWorld, onWorld);
        Il2Cpp3.exports.livenessCalculationFromStatics(state);
        Il2Cpp3.exports.livenessCalculationEnd(state);
      } else {
        const realloc = (handle, size) => {
          if (!handle.isNull() && size.compare(0) == 0) {
            Il2Cpp3.free(handle);
            return NULL;
          } else {
            return Il2Cpp3.alloc(size);
          }
        };
        const reallocCallback = new NativeCallback(realloc, "pointer", ["pointer", "size_t", "pointer"]);
        this.stopWorld();
        const state = Il2Cpp3.exports.livenessAllocateStruct(klass, 0, chooseCallback, NULL, reallocCallback);
        Il2Cpp3.exports.livenessCalculationFromStatics(state);
        Il2Cpp3.exports.livenessFinalize(state);
        this.startWorld();
        Il2Cpp3.exports.livenessFreeStruct(state);
      }
      return matches;
    },
    /**
     * Forces a garbage collection of the specified generation.
     */
    collect(generation) {
      Il2Cpp3.exports.gcCollect(generation < 0 ? 0 : generation > 2 ? 2 : generation);
    },
    /**
     * Forces a garbage collection.
     */
    collectALittle() {
      Il2Cpp3.exports.gcCollectALittle();
    },
    /**
     *  Resumes all the previously stopped threads.
     */
    startWorld() {
      return Il2Cpp3.exports.gcStartWorld();
    },
    /**
     * Performs an incremental garbage collection.
     */
    startIncrementalCollection() {
      return Il2Cpp3.exports.gcStartIncrementalCollection();
    },
    /**
     * Stops all threads which may access the garbage collected heap, other
     * than the caller.
     */
    stopWorld() {
      return Il2Cpp3.exports.gcStopWorld();
    }
  };
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Android;
(function(Android2) {
  getter(Android2, "apiLevel", () => {
    const value = getProperty("ro.build.version.sdk");
    return value ? parseInt(value) : null;
  }, lazy);
  function getProperty(name2) {
    const handle = Process.findModuleByName("libc.so")?.findExportByName("__system_property_get");
    if (handle) {
      const __system_property_get = new NativeFunction(handle, "void", ["pointer", "pointer"]);
      const value = Memory.alloc(92).writePointer(NULL);
      __system_property_get(Memory.allocUtf8String(name2), value);
      return value.readCString() ?? void 0;
    }
  }
})(Android || (Android = {}));
function raise(message) {
  const error = new Error(message);
  error.name = "Il2CppError";
  error.stack = error.stack?.replace(/^(Il2Cpp)?Error/, "\x1B[0m\x1B[38;5;9mil2cpp\x1B[0m")?.replace(/\n    at (.+) \((.+):(.+)\)/, "\x1B[3m\x1B[2m")?.concat("\x1B[0m");
  throw error;
}
function warn(message) {
  globalThis.console.log(`\x1B[38;5;11mil2cpp\x1B[0m: ${message}`);
}
function ok(message) {
  globalThis.console.log(`\x1B[38;5;10mil2cpp\x1B[0m: ${message}`);
}
function inform(message) {
  globalThis.console.log(`\x1B[38;5;12mil2cpp\x1B[0m: ${message}`);
}
function decorate(target, decorator, descriptors = Object.getOwnPropertyDescriptors(target)) {
  for (const key in descriptors) {
    descriptors[key] = decorator(target, key, descriptors[key]);
  }
  Object.defineProperties(target, descriptors);
  return target;
}
function getter(target, key, get, decorator) {
  globalThis.Object.defineProperty(target, key, decorator?.(target, key, { get, configurable: true }) ?? { get, configurable: true });
}
function cyrb53(str) {
  let h1 = 3735928559;
  let h2 = 1103547991;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ h1 >>> 16, 2246822507);
  h1 ^= Math.imul(h2 ^ h2 >>> 13, 3266489909);
  h2 = Math.imul(h2 ^ h2 >>> 16, 2246822507);
  h2 ^= Math.imul(h1 ^ h1 >>> 13, 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
function exportsHash(module) {
  return cyrb53(module.enumerateExports().sort((a, b) => a.name.localeCompare(b.name)).map((_) => _.name + _.address.sub(module.base)).join(""));
}
function lazy(_, propertyKey, descriptor) {
  const getter2 = descriptor.get;
  if (!getter2) {
    throw new Error("@lazy can only be applied to getter accessors");
  }
  descriptor.get = function() {
    const value = getter2.call(this);
    Object.defineProperty(this, propertyKey, {
      value,
      configurable: descriptor.configurable,
      enumerable: descriptor.enumerable,
      writable: false
    });
    return value;
  };
  return descriptor;
}
var NativeStruct = class {
  handle;
  constructor(handleOrWrapper) {
    if (handleOrWrapper instanceof NativePointer) {
      this.handle = handleOrWrapper;
    } else {
      this.handle = handleOrWrapper.handle;
    }
  }
  equals(other) {
    return this.handle.equals(other.handle);
  }
  isNull() {
    return this.handle.isNull();
  }
  asNullable() {
    return this.isNull() ? null : this;
  }
};
function addFlippedEntries(obj) {
  return Object.keys(obj).reduce((obj2, key) => (obj2[obj2[key]] = key, obj2), obj);
}
NativePointer.prototype.offsetOf = function(condition, depth) {
  depth ??= 512;
  for (let i = 0; depth > 0 ? i < depth : i < -depth; i++) {
    if (condition(depth > 0 ? this.add(i) : this.sub(i))) {
      return i;
    }
  }
  return null;
};
function readNativeIterator(block) {
  const array = [];
  const iterator = Memory.alloc(Process.pointerSize);
  let handle = block(iterator);
  while (!handle.isNull()) {
    array.push(handle);
    handle = block(iterator);
  }
  return array;
}
function readNativeList(block) {
  const lengthPointer = Memory.alloc(Process.pointerSize);
  const startPointer = block(lengthPointer);
  if (startPointer.isNull()) {
    return [];
  }
  const array = new Array(lengthPointer.readInt());
  for (let i = 0; i < array.length; i++) {
    array[i] = startPointer.add(i * Process.pointerSize).readPointer();
  }
  return array;
}
function recycle(Class) {
  return new Proxy(Class, {
    cache: /* @__PURE__ */ new Map(),
    construct(Target, argArray) {
      const handle = argArray[0].toUInt32();
      if (!this.cache.has(handle)) {
        this.cache.set(handle, new Target(argArray[0]));
      }
      return this.cache.get(handle);
    }
  });
}
var UnityVersion;
(function(UnityVersion2) {
  const pattern = /(6\d{3}|20\d{2}|\d)\.(\d)\.(\d{1,2})(?:[abcfp]|rc){0,2}\d?/;
  function find(string) {
    return string?.match(pattern)?.[0];
  }
  UnityVersion2.find = find;
  function gte(a, b) {
    return compare(a, b) >= 0;
  }
  UnityVersion2.gte = gte;
  function lt(a, b) {
    return compare(a, b) < 0;
  }
  UnityVersion2.lt = lt;
  function compare(a, b) {
    const aMatches = a.match(pattern);
    const bMatches = b.match(pattern);
    for (let i = 1; i <= 3; i++) {
      const a2 = Number(aMatches?.[i] ?? -1);
      const b2 = Number(bMatches?.[i] ?? -1);
      if (a2 > b2)
        return 1;
      else if (a2 < b2)
        return -1;
    }
    return 0;
  }
})(UnityVersion || (UnityVersion = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  function alloc(size = Process.pointerSize) {
    return Il2Cpp3.exports.alloc(size);
  }
  Il2Cpp3.alloc = alloc;
  function free(pointer) {
    return Il2Cpp3.exports.free(pointer);
  }
  Il2Cpp3.free = free;
  function read(pointer, type) {
    switch (type.enumValue) {
      case Il2Cpp3.Type.Enum.BOOLEAN:
        return !!pointer.readS8();
      case Il2Cpp3.Type.Enum.BYTE:
        return pointer.readS8();
      case Il2Cpp3.Type.Enum.UBYTE:
        return pointer.readU8();
      case Il2Cpp3.Type.Enum.SHORT:
        return pointer.readS16();
      case Il2Cpp3.Type.Enum.USHORT:
        return pointer.readU16();
      case Il2Cpp3.Type.Enum.INT:
        return pointer.readS32();
      case Il2Cpp3.Type.Enum.UINT:
        return pointer.readU32();
      case Il2Cpp3.Type.Enum.CHAR:
        return pointer.readU16();
      case Il2Cpp3.Type.Enum.LONG:
        return pointer.readS64();
      case Il2Cpp3.Type.Enum.ULONG:
        return pointer.readU64();
      case Il2Cpp3.Type.Enum.FLOAT:
        return pointer.readFloat();
      case Il2Cpp3.Type.Enum.DOUBLE:
        return pointer.readDouble();
      case Il2Cpp3.Type.Enum.NINT:
      case Il2Cpp3.Type.Enum.NUINT:
        return pointer.readPointer();
      case Il2Cpp3.Type.Enum.POINTER:
        return new Il2Cpp3.Pointer(pointer.readPointer(), type.class.baseType);
      case Il2Cpp3.Type.Enum.VALUE_TYPE:
        return new Il2Cpp3.ValueType(pointer, type);
      case Il2Cpp3.Type.Enum.OBJECT:
      case Il2Cpp3.Type.Enum.CLASS:
        return new Il2Cpp3.Object(pointer.readPointer());
      case Il2Cpp3.Type.Enum.GENERIC_INSTANCE:
        return type.class.isValueType ? new Il2Cpp3.ValueType(pointer, type) : new Il2Cpp3.Object(pointer.readPointer());
      case Il2Cpp3.Type.Enum.STRING:
        return new Il2Cpp3.String(pointer.readPointer());
      case Il2Cpp3.Type.Enum.ARRAY:
      case Il2Cpp3.Type.Enum.NARRAY:
        return new Il2Cpp3.Array(pointer.readPointer());
    }
    raise(`couldn't read the value from ${pointer} using an unhandled or unknown type ${type.name} (${type.enumValue}), please file an issue`);
  }
  Il2Cpp3.read = read;
  function write(pointer, value, type) {
    switch (type.enumValue) {
      case Il2Cpp3.Type.Enum.BOOLEAN:
        return pointer.writeS8(+value);
      case Il2Cpp3.Type.Enum.BYTE:
        return pointer.writeS8(value);
      case Il2Cpp3.Type.Enum.UBYTE:
        return pointer.writeU8(value);
      case Il2Cpp3.Type.Enum.SHORT:
        return pointer.writeS16(value);
      case Il2Cpp3.Type.Enum.USHORT:
        return pointer.writeU16(value);
      case Il2Cpp3.Type.Enum.INT:
        return pointer.writeS32(value);
      case Il2Cpp3.Type.Enum.UINT:
        return pointer.writeU32(value);
      case Il2Cpp3.Type.Enum.CHAR:
        return pointer.writeU16(value);
      case Il2Cpp3.Type.Enum.LONG:
        return pointer.writeS64(value);
      case Il2Cpp3.Type.Enum.ULONG:
        return pointer.writeU64(value);
      case Il2Cpp3.Type.Enum.FLOAT:
        return pointer.writeFloat(value);
      case Il2Cpp3.Type.Enum.DOUBLE:
        return pointer.writeDouble(value);
      case Il2Cpp3.Type.Enum.NINT:
      case Il2Cpp3.Type.Enum.NUINT:
      case Il2Cpp3.Type.Enum.POINTER:
      case Il2Cpp3.Type.Enum.STRING:
      case Il2Cpp3.Type.Enum.ARRAY:
      case Il2Cpp3.Type.Enum.NARRAY:
        return pointer.writePointer(value);
      case Il2Cpp3.Type.Enum.VALUE_TYPE:
        return Memory.copy(pointer, value, type.class.valueTypeSize), pointer;
      case Il2Cpp3.Type.Enum.OBJECT:
      case Il2Cpp3.Type.Enum.CLASS:
      case Il2Cpp3.Type.Enum.GENERIC_INSTANCE:
        return value instanceof Il2Cpp3.ValueType ? (Memory.copy(pointer, value, type.class.valueTypeSize), pointer) : pointer.writePointer(value);
    }
    raise(`couldn't write value ${value} to ${pointer} using an unhandled or unknown type ${type.name} (${type.enumValue}), please file an issue`);
  }
  Il2Cpp3.write = write;
  function fromFridaValue(value, type) {
    if (globalThis.Array.isArray(value)) {
      const handle = Memory.alloc(type.class.valueTypeSize);
      const fields = type.class.fields.filter((_) => !_.isStatic);
      for (let i = 0; i < fields.length; i++) {
        const convertedValue = fromFridaValue(value[i], fields[i].type);
        write(handle.add(fields[i].offset).sub(Il2Cpp3.Object.headerSize), convertedValue, fields[i].type);
      }
      return new Il2Cpp3.ValueType(handle, type);
    } else if (value instanceof NativePointer) {
      if (type.isByReference) {
        return new Il2Cpp3.Reference(value, type);
      }
      switch (type.enumValue) {
        case Il2Cpp3.Type.Enum.POINTER:
          return new Il2Cpp3.Pointer(value, type.class.baseType);
        case Il2Cpp3.Type.Enum.STRING:
          return new Il2Cpp3.String(value);
        case Il2Cpp3.Type.Enum.CLASS:
        case Il2Cpp3.Type.Enum.GENERIC_INSTANCE:
        case Il2Cpp3.Type.Enum.OBJECT:
          return new Il2Cpp3.Object(value);
        case Il2Cpp3.Type.Enum.ARRAY:
        case Il2Cpp3.Type.Enum.NARRAY:
          return new Il2Cpp3.Array(value);
        default:
          return value;
      }
    } else if (type.enumValue == Il2Cpp3.Type.Enum.BOOLEAN) {
      return !!value;
    } else if (type.enumValue == Il2Cpp3.Type.Enum.VALUE_TYPE && type.class.isEnum) {
      return fromFridaValue([value], type);
    } else {
      return value;
    }
  }
  Il2Cpp3.fromFridaValue = fromFridaValue;
  function toFridaValue(value) {
    if (typeof value == "boolean") {
      return +value;
    } else if (value instanceof Il2Cpp3.ValueType) {
      if (value.type.class.isEnum) {
        return value.field("value__").value;
      } else {
        const _ = value.type.class.fields.filter((_2) => !_2.isStatic).map((_2) => toFridaValue(_2.bind(value).value));
        return _.length == 0 ? [0] : _;
      }
    } else {
      return value;
    }
  }
  Il2Cpp3.toFridaValue = toFridaValue;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  getter(Il2Cpp3, "module", () => {
    return tryModule() ?? raise("Could not find IL2CPP module");
  });
  async function initialize(blocking = false) {
    const module = tryModule() ?? await new Promise((resolve) => {
      const [moduleName, fallbackModuleName] = getExpectedModuleNames();
      const timeout = setTimeout(() => {
        warn(`after 10 seconds, IL2CPP module '${moduleName}' has not been loaded yet, is the app running?`);
      }, 1e4);
      const moduleObserver = Process.attachModuleObserver({
        onAdded(module2) {
          if (module2.name == moduleName || fallbackModuleName && module2.name == fallbackModuleName) {
            clearTimeout(timeout);
            setImmediate(() => {
              resolve(module2);
              moduleObserver.detach();
            });
          }
        }
      });
    });
    Reflect.defineProperty(Il2Cpp3, "module", { value: module });
    if (Il2Cpp3.exports.getCorlib().isNull()) {
      return await new Promise((resolve) => {
        const interceptor = Interceptor.attach(Il2Cpp3.exports.initialize, {
          onLeave() {
            interceptor.detach();
            blocking ? resolve(true) : setImmediate(() => resolve(false));
          }
        });
      });
    }
    return false;
  }
  Il2Cpp3.initialize = initialize;
  function tryModule() {
    const [moduleName, fallback] = getExpectedModuleNames();
    return Process.findModuleByName(moduleName) ?? Process.findModuleByName(fallback ?? moduleName) ?? (Process.platform == "darwin" ? Process.findModuleByAddress(DebugSymbol.fromName("il2cpp_init").address) : void 0) ?? void 0;
  }
  function getExpectedModuleNames() {
    if (Il2Cpp3.$config.moduleName) {
      return [Il2Cpp3.$config.moduleName];
    }
    switch (Process.platform) {
      case "linux":
        return [Android.apiLevel ? "libil2cpp.so" : "GameAssembly.so"];
      case "windows":
        return ["GameAssembly.dll"];
      case "darwin":
        return ["UnityFramework", "GameAssembly.dylib"];
    }
    raise(`${Process.platform} is not supported yet`);
  }
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  async function perform(block, flag = "bind") {
    let attachedThread = null;
    try {
      const isInMainThread = await Il2Cpp3.initialize(flag == "main");
      if (flag == "main" && !isInMainThread) {
        return perform(() => Il2Cpp3.mainThread.schedule(block), "free");
      }
      if (Il2Cpp3.currentThread == null) {
        attachedThread = Il2Cpp3.domain.attach();
      }
      if (flag == "bind" && attachedThread != null) {
        Script.bindWeak(globalThis, () => attachedThread?.detach());
      }
      const result = block();
      return result instanceof Promise ? await result : result;
    } catch (error) {
      Script.nextTick((_) => {
        throw _;
      }, error);
      return Promise.reject(error);
    } finally {
      if (flag == "free" && attachedThread != null) {
        attachedThread.detach();
      }
    }
  }
  Il2Cpp3.perform = perform;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class Tracer {
    /** @internal */
    #state = {
      depth: 0,
      buffer: [],
      history: /* @__PURE__ */ new Set(),
      flush: () => {
        if (this.#state.depth == 0) {
          const message = `
${this.#state.buffer.join("\n")}
`;
          if (this.#verbose) {
            inform(message);
          } else {
            const hash = cyrb53(message);
            if (!this.#state.history.has(hash)) {
              this.#state.history.add(hash);
              inform(message);
            }
          }
          this.#state.buffer.length = 0;
        }
      }
    };
    /** @internal */
    #threadId = Il2Cpp3.mainThread.id;
    /** @internal */
    #verbose = false;
    /** @internal */
    #applier;
    /** @internal */
    #targets = [];
    /** @internal */
    #domain;
    /** @internal */
    #assemblies;
    /** @internal */
    #classes;
    /** @internal */
    #methods;
    /** @internal */
    #assemblyFilter;
    /** @internal */
    #classFilter;
    /** @internal */
    #methodFilter;
    /** @internal */
    #parameterFilter;
    constructor(applier) {
      this.#applier = applier;
    }
    /** */
    thread(thread) {
      this.#threadId = thread.id;
      return this;
    }
    /** Determines whether print duplicate logs. */
    verbose(value) {
      this.#verbose = value;
      return this;
    }
    /** Sets the application domain as the place where to find the target methods. */
    domain() {
      this.#domain = Il2Cpp3.domain;
      return this;
    }
    /** Sets the passed `assemblies` as the place where to find the target methods. */
    assemblies(...assemblies) {
      this.#assemblies = assemblies;
      return this;
    }
    /** Sets the passed `classes` as the place where to find the target methods. */
    classes(...classes) {
      this.#classes = classes;
      return this;
    }
    /** Sets the passed `methods` as the target methods. */
    methods(...methods) {
      this.#methods = methods;
      return this;
    }
    /** Filters the assemblies where to find the target methods. */
    filterAssemblies(filter) {
      this.#assemblyFilter = filter;
      return this;
    }
    /** Filters the classes where to find the target methods. */
    filterClasses(filter) {
      this.#classFilter = filter;
      return this;
    }
    /** Filters the target methods. */
    filterMethods(filter) {
      this.#methodFilter = filter;
      return this;
    }
    /** Filters the target methods. */
    filterParameters(filter) {
      this.#parameterFilter = filter;
      return this;
    }
    /** Commits the current changes by finding the target methods. */
    and() {
      const filterMethod = (method) => {
        if (this.#parameterFilter == void 0) {
          this.#targets.push(method);
          return;
        }
        for (const parameter of method.parameters) {
          if (this.#parameterFilter(parameter)) {
            this.#targets.push(method);
            break;
          }
        }
      };
      const filterMethods = (values) => {
        for (const method of values) {
          filterMethod(method);
        }
      };
      const filterClass = (klass) => {
        if (this.#methodFilter == void 0) {
          filterMethods(klass.methods);
          return;
        }
        for (const method of klass.methods) {
          if (this.#methodFilter(method)) {
            filterMethod(method);
          }
        }
      };
      const filterClasses = (values) => {
        for (const klass of values) {
          filterClass(klass);
        }
      };
      const filterAssembly = (assembly) => {
        if (this.#classFilter == void 0) {
          filterClasses(assembly.image.classes);
          return;
        }
        for (const klass of assembly.image.classes) {
          if (this.#classFilter(klass)) {
            filterClass(klass);
          }
        }
      };
      const filterAssemblies = (assemblies) => {
        for (const assembly of assemblies) {
          filterAssembly(assembly);
        }
      };
      const filterDomain = (domain) => {
        if (this.#assemblyFilter == void 0) {
          filterAssemblies(domain.assemblies);
          return;
        }
        for (const assembly of domain.assemblies) {
          if (this.#assemblyFilter(assembly)) {
            filterAssembly(assembly);
          }
        }
      };
      this.#methods ? filterMethods(this.#methods) : this.#classes ? filterClasses(this.#classes) : this.#assemblies ? filterAssemblies(this.#assemblies) : this.#domain ? filterDomain(this.#domain) : void 0;
      this.#assemblies = void 0;
      this.#classes = void 0;
      this.#methods = void 0;
      this.#assemblyFilter = void 0;
      this.#classFilter = void 0;
      this.#methodFilter = void 0;
      this.#parameterFilter = void 0;
      return this;
    }
    /** Starts tracing. */
    attach() {
      for (const target of this.#targets) {
        if (!target.virtualAddress.isNull()) {
          try {
            this.#applier(target, this.#state, this.#threadId);
          } catch (e) {
            switch (e.message) {
              case /unable to intercept function at \w+; please file a bug/.exec(e.message)?.input:
              case "already replaced this function":
                break;
              default:
                throw e;
            }
          }
        }
      }
    }
  }
  Il2Cpp3.Tracer = Tracer;
  function trace(parameters = false) {
    const applier = () => (method, state, threadId) => {
      const paddedVirtualAddress = method.relativeVirtualAddress.toString(16).padStart(8, "0");
      Interceptor.attach(method.virtualAddress, {
        onEnter() {
          if (this.threadId == threadId) {
            state.buffer.push(`\x1B[2m0x${paddedVirtualAddress}\x1B[0m ${`\u2502 `.repeat(state.depth++)}\u250C\u2500\x1B[35m${method.class.type.name}::\x1B[1m${method.name}\x1B[0m\x1B[0m`);
          }
        },
        onLeave() {
          if (this.threadId == threadId) {
            state.buffer.push(`\x1B[2m0x${paddedVirtualAddress}\x1B[0m ${`\u2502 `.repeat(--state.depth)}\u2514\u2500\x1B[33m${method.class.type.name}::\x1B[1m${method.name}\x1B[0m\x1B[0m`);
            state.flush();
          }
        }
      });
    };
    const applierWithParameters = () => (method, state, threadId) => {
      const paddedVirtualAddress = method.relativeVirtualAddress.toString(16).padStart(8, "0");
      const startIndex = +!method.isStatic | +Il2Cpp3.unityVersionIsBelow201830;
      const callback = function(...args) {
        if (this.threadId == threadId) {
          const thisParameter = method.isStatic ? void 0 : new Il2Cpp3.Parameter("this", -1, method.class.type);
          const parameters2 = thisParameter ? [thisParameter].concat(method.parameters) : method.parameters;
          state.buffer.push(`\x1B[2m0x${paddedVirtualAddress}\x1B[0m ${`\u2502 `.repeat(state.depth++)}\u250C\u2500\x1B[35m${method.class.type.name}::\x1B[1m${method.name}\x1B[0m\x1B[0m(${parameters2.map((e) => `\x1B[32m${e.name}\x1B[0m = \x1B[31m${Il2Cpp3.fromFridaValue(args[e.position + startIndex], e.type)}\x1B[0m`).join(", ")})`);
        }
        const returnValue = method.nativeFunction(...args);
        if (this.threadId == threadId) {
          state.buffer.push(`\x1B[2m0x${paddedVirtualAddress}\x1B[0m ${`\u2502 `.repeat(--state.depth)}\u2514\u2500\x1B[33m${method.class.type.name}::\x1B[1m${method.name}\x1B[0m\x1B[0m${returnValue == void 0 ? "" : ` = \x1B[36m${Il2Cpp3.fromFridaValue(returnValue, method.returnType)}`}\x1B[0m`);
          state.flush();
        }
        return returnValue;
      };
      method.revert();
      const nativeCallback = new NativeCallback(callback, method.returnType.fridaAlias, method.fridaSignature);
      Interceptor.replace(method.virtualAddress, nativeCallback);
    };
    return new Il2Cpp3.Tracer(parameters ? applierWithParameters() : applier());
  }
  Il2Cpp3.trace = trace;
  function backtrace(mode) {
    const methods = Il2Cpp3.domain.assemblies.flatMap((_) => _.image.classes.flatMap((_2) => _2.methods.filter((_3) => !_3.virtualAddress.isNull()))).sort((_, __) => _.virtualAddress.compare(__.virtualAddress));
    const searchInsert = (target) => {
      let left = 0;
      let right = methods.length - 1;
      while (left <= right) {
        const pivot = Math.floor((left + right) / 2);
        const comparison = methods[pivot].virtualAddress.compare(target);
        if (comparison == 0) {
          return methods[pivot];
        } else if (comparison > 0) {
          right = pivot - 1;
        } else {
          left = pivot + 1;
        }
      }
      return methods[right];
    };
    const applier = () => (method, state, threadId) => {
      Interceptor.attach(method.virtualAddress, function() {
        if (this.threadId == threadId) {
          const handles = globalThis.Thread.backtrace(this.context, mode);
          handles.unshift(method.virtualAddress);
          for (const handle of handles) {
            if (handle.compare(Il2Cpp3.module.base) > 0 && handle.compare(Il2Cpp3.module.base.add(Il2Cpp3.module.size)) < 0) {
              const method2 = searchInsert(handle);
              if (method2) {
                const offset = handle.sub(method2.virtualAddress);
                if (offset.compare(4095) < 0) {
                  state.buffer.push(`\x1B[2m0x${method2.relativeVirtualAddress.toString(16).padStart(8, "0")}\x1B[0m\x1B[2m+0x${offset.toString(16).padStart(3, `0`)}\x1B[0m ${method2.class.type.name}::\x1B[1m${method2.name}\x1B[0m`);
                }
              }
            }
          }
          state.flush();
        }
      });
    };
    return new Il2Cpp3.Tracer(applier());
  }
  Il2Cpp3.backtrace = backtrace;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class Array2 extends NativeStruct {
    /** Gets the Il2CppArray struct size, possibly equal to `Process.pointerSize * 4`. */
    static get headerSize() {
      return Il2Cpp3.corlib.class("System.Array").instanceSize;
    }
    /** @internal Gets a pointer to the first element of the current array. */
    get elements() {
      const array2 = Il2Cpp3.string("v").object.method("ToCharArray", 0).invoke();
      const offset = array2.handle.offsetOf((_) => _.readS16() == 118) ?? raise("couldn't find the elements offset in the native array struct");
      getter(Il2Cpp3.Array.prototype, "elements", function() {
        return new Il2Cpp3.Pointer(this.handle.add(offset), this.elementType);
      }, lazy);
      return this.elements;
    }
    /** Gets the size of the object encompassed by the current array. */
    get elementSize() {
      return this.elementType.class.arrayElementSize;
    }
    /** Gets the type of the object encompassed by the current array. */
    get elementType() {
      return this.object.class.type.class.baseType;
    }
    /** Gets the total number of elements in all the dimensions of the current array. */
    get length() {
      return Il2Cpp3.exports.arrayGetLength(this);
    }
    /** Gets the encompassing object of the current array. */
    get object() {
      return new Il2Cpp3.Object(this);
    }
    /** Gets the element at the specified index of the current array. */
    get(index) {
      if (index < 0 || index >= this.length) {
        raise(`cannot get element at index ${index} as the array length is ${this.length}`);
      }
      return this.elements.get(index);
    }
    /** Sets the element at the specified index of the current array. */
    set(index, value) {
      if (index < 0 || index >= this.length) {
        raise(`cannot set element at index ${index} as the array length is ${this.length}`);
      }
      this.elements.set(index, value);
    }
    /** */
    toString() {
      return this.isNull() ? "null" : `[${this.elements.read(this.length, 0)}]`;
    }
    /** Iterable. */
    *[Symbol.iterator]() {
      for (let i = 0; i < this.length; i++) {
        yield this.elements.get(i);
      }
    }
  }
  __decorate([
    lazy
  ], Array2.prototype, "elementSize", null);
  __decorate([
    lazy
  ], Array2.prototype, "elementType", null);
  __decorate([
    lazy
  ], Array2.prototype, "length", null);
  __decorate([
    lazy
  ], Array2.prototype, "object", null);
  __decorate([
    lazy
  ], Array2, "headerSize", null);
  Il2Cpp3.Array = Array2;
  function array(klass, lengthOrElements) {
    const length = typeof lengthOrElements == "number" ? lengthOrElements : lengthOrElements.length;
    const array2 = new Il2Cpp3.Array(Il2Cpp3.exports.arrayNew(klass, length));
    if (globalThis.Array.isArray(lengthOrElements)) {
      array2.elements.write(lengthOrElements);
    }
    return array2;
  }
  Il2Cpp3.array = array;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  let Assembly = class Assembly extends NativeStruct {
    /** Gets the image of this assembly. */
    get image() {
      if (Il2Cpp3.exports.assemblyGetImage.isNull()) {
        const runtimeModule = this.object.tryMethod("GetType", 1)?.invoke(Il2Cpp3.string("<Module>"))?.asNullable()?.tryMethod("get_Module")?.invoke() ?? this.object.tryMethod("GetModules", 1)?.invoke(false)?.get(0) ?? raise(`couldn't find the runtime module object of assembly ${this.name}`);
        return new Il2Cpp3.Image(runtimeModule.field("_impl").value);
      }
      return new Il2Cpp3.Image(Il2Cpp3.exports.assemblyGetImage(this));
    }
    /** Gets the name of this assembly. */
    get name() {
      return this.image.name.replace(".dll", "");
    }
    /** Gets the encompassing object of the current assembly. */
    get object() {
      for (const _ of Il2Cpp3.domain.object.method("GetAssemblies", 1).invoke(false)) {
        if (_.field("_mono_assembly").value.equals(this)) {
          return _;
        }
      }
      raise("couldn't find the object of the native assembly struct");
    }
  };
  __decorate([
    lazy
  ], Assembly.prototype, "name", null);
  __decorate([
    lazy
  ], Assembly.prototype, "object", null);
  Assembly = __decorate([
    recycle
  ], Assembly);
  Il2Cpp3.Assembly = Assembly;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  let Class = class Class extends NativeStruct {
    /** Gets the actual size of the instance of the current class. */
    get actualInstanceSize() {
      const SystemString2 = Il2Cpp3.corlib.class("System.String");
      const offset = SystemString2.handle.offsetOf((_) => _.readInt() == SystemString2.instanceSize - 2) ?? raise("couldn't find the actual instance size offset in the native class struct");
      getter(Il2Cpp3.Class.prototype, "actualInstanceSize", function() {
        return this.handle.add(offset).readS32();
      }, lazy);
      return this.actualInstanceSize;
    }
    /** Gets the array class which encompass the current class. */
    get arrayClass() {
      return new Il2Cpp3.Class(Il2Cpp3.exports.classGetArrayClass(this, 1));
    }
    /** Gets the size of the object encompassed by the current array class. */
    get arrayElementSize() {
      return Il2Cpp3.exports.classGetArrayElementSize(this);
    }
    /** Gets the name of the assembly in which the current class is defined. */
    get assemblyName() {
      return Il2Cpp3.exports.classGetAssemblyName(this).readUtf8String().replace(".dll", "");
    }
    /** Gets the class that declares the current nested class. */
    get declaringClass() {
      return new Il2Cpp3.Class(Il2Cpp3.exports.classGetDeclaringType(this)).asNullable();
    }
    /** Gets the encompassed type of this array, reference, pointer or enum type. */
    get baseType() {
      return new Il2Cpp3.Type(Il2Cpp3.exports.classGetBaseType(this)).asNullable();
    }
    /** Gets the class of the object encompassed or referred to by the current array, pointer or reference class. */
    get elementClass() {
      return new Il2Cpp3.Class(Il2Cpp3.exports.classGetElementClass(this)).asNullable();
    }
    /** Gets the fields of the current class. */
    get fields() {
      return readNativeIterator((_) => Il2Cpp3.exports.classGetFields(this, _)).map((_) => new Il2Cpp3.Field(_));
    }
    /** Gets the flags of the current class. */
    get flags() {
      return Il2Cpp3.exports.classGetFlags(this);
    }
    /** Gets the full name (namespace + name) of the current class. */
    get fullName() {
      return this.namespace ? `${this.namespace}.${this.name}` : this.name;
    }
    /** Gets the generic class of the current class if the current class is inflated. */
    get genericClass() {
      const klass = this.image.tryClass(this.fullName)?.asNullable();
      return klass?.equals(this) ? null : klass ?? null;
    }
    /** Gets the generics parameters of this generic class. */
    get generics() {
      if (!this.isGeneric && !this.isInflated) {
        return [];
      }
      const types = this.type.object.method("GetGenericArguments").invoke();
      return globalThis.Array.from(types).map((_) => new Il2Cpp3.Class(Il2Cpp3.exports.classFromObject(_)));
    }
    /** Determines whether the GC has tracking references to the current class instances. */
    get hasReferences() {
      return !!Il2Cpp3.exports.classHasReferences(this);
    }
    /** Determines whether ther current class has a valid static constructor. */
    get hasStaticConstructor() {
      const staticConstructor = this.tryMethod(".cctor");
      return staticConstructor != null && !staticConstructor.virtualAddress.isNull();
    }
    /** Gets the image in which the current class is defined. */
    get image() {
      return new Il2Cpp3.Image(Il2Cpp3.exports.classGetImage(this));
    }
    /** Gets the size of the instance of the current class. */
    get instanceSize() {
      return Il2Cpp3.exports.classGetInstanceSize(this);
    }
    /** Determines whether the current class is abstract. */
    get isAbstract() {
      return !!Il2Cpp3.exports.classIsAbstract(this);
    }
    /** Determines whether the current class is blittable. */
    get isBlittable() {
      return !!Il2Cpp3.exports.classIsBlittable(this);
    }
    /** Determines whether the current class is an enumeration. */
    get isEnum() {
      return !!Il2Cpp3.exports.classIsEnum(this);
    }
    /** Determines whether the current class is a generic one. */
    get isGeneric() {
      return !!Il2Cpp3.exports.classIsGeneric(this);
    }
    /** Determines whether the current class is inflated. */
    get isInflated() {
      return !!Il2Cpp3.exports.classIsInflated(this);
    }
    /** Determines whether the current class is an interface. */
    get isInterface() {
      return !!Il2Cpp3.exports.classIsInterface(this);
    }
    /** Determines whether the current class is a struct. */
    get isStruct() {
      return this.isValueType && !this.isEnum;
    }
    /** Determines whether the current class is a value type. */
    get isValueType() {
      return !!Il2Cpp3.exports.classIsValueType(this);
    }
    /** Gets the interfaces implemented or inherited by the current class. */
    get interfaces() {
      return readNativeIterator((_) => Il2Cpp3.exports.classGetInterfaces(this, _)).map((_) => new Il2Cpp3.Class(_));
    }
    /** Gets the methods implemented by the current class. */
    get methods() {
      return readNativeIterator((_) => Il2Cpp3.exports.classGetMethods(this, _)).map((_) => new Il2Cpp3.Method(_));
    }
    /** Gets the name of the current class. */
    get name() {
      return Il2Cpp3.exports.classGetName(this).readUtf8String();
    }
    /** Gets the namespace of the current class. */
    get namespace() {
      return Il2Cpp3.exports.classGetNamespace(this).readUtf8String() || void 0;
    }
    /** Gets the classes nested inside the current class. */
    get nestedClasses() {
      return readNativeIterator((_) => Il2Cpp3.exports.classGetNestedClasses(this, _)).map((_) => new Il2Cpp3.Class(_));
    }
    /** Gets the class from which the current class directly inherits. */
    get parent() {
      return new Il2Cpp3.Class(Il2Cpp3.exports.classGetParent(this)).asNullable();
    }
    /** Gets the pointer class of the current class. */
    get pointerClass() {
      return new Il2Cpp3.Class(Il2Cpp3.exports.classFromObject(this.type.object.method("MakePointerType").invoke()));
    }
    /** Gets the rank (number of dimensions) of the current array class. */
    get rank() {
      let rank = 0;
      const name2 = this.name;
      for (let i = this.name.length - 1; i > 0; i--) {
        const c = name2[i];
        if (c == "]")
          rank++;
        else if (c == "[" || rank == 0)
          break;
        else if (c == ",")
          rank++;
        else
          break;
      }
      return rank;
    }
    /** Gets a pointer to the static fields of the current class. */
    get staticFieldsData() {
      return Il2Cpp3.exports.classGetStaticFieldData(this);
    }
    /** Gets the size of the instance - as a value type - of the current class. */
    get valueTypeSize() {
      return Il2Cpp3.exports.classGetValueTypeSize(this, NULL);
    }
    /** Gets the type of the current class. */
    get type() {
      return new Il2Cpp3.Type(Il2Cpp3.exports.classGetType(this));
    }
    /** Allocates a new object of the current class. */
    alloc() {
      return new Il2Cpp3.Object(Il2Cpp3.exports.objectNew(this));
    }
    /** Gets the field identified by the given name. */
    field(name2) {
      return this.tryField(name2) ?? raise(`couldn't find field ${name2} in class ${this.type.name}`);
    }
    /** Gets the hierarchy of the current class. */
    *hierarchy(options) {
      let klass = options?.includeCurrent ?? true ? this : this.parent;
      while (klass) {
        yield klass;
        klass = klass.parent;
      }
    }
    /** Builds a generic instance of the current generic class. */
    inflate(...classes) {
      if (!this.isGeneric) {
        raise(`cannot inflate class ${this.type.name} as it has no generic parameters`);
      }
      if (this.generics.length != classes.length) {
        raise(`cannot inflate class ${this.type.name} as it needs ${this.generics.length} generic parameter(s), not ${classes.length}`);
      }
      const types = classes.map((_) => _.type.object);
      const typeArray = Il2Cpp3.array(Il2Cpp3.corlib.class("System.Type"), types);
      const inflatedType = this.type.object.method("MakeGenericType", 1).invoke(typeArray);
      return new Il2Cpp3.Class(Il2Cpp3.exports.classFromObject(inflatedType));
    }
    /** Calls the static constructor of the current class. */
    initialize() {
      Il2Cpp3.exports.classInitialize(this);
      return this;
    }
    /** Determines whether an instance of `other` class can be assigned to a variable of the current type. */
    isAssignableFrom(other) {
      return !!Il2Cpp3.exports.classIsAssignableFrom(this, other);
    }
    /** Determines whether the current class derives from `other` class. */
    isSubclassOf(other, checkInterfaces) {
      return !!Il2Cpp3.exports.classIsSubclassOf(this, other, +checkInterfaces);
    }
    /** Gets the method identified by the given name and parameter count. */
    method(name2, parameterCount = -1) {
      return this.tryMethod(name2, parameterCount) ?? raise(`couldn't find method ${name2} in class ${this.type.name}`);
    }
    /** Gets the nested class with the given name. */
    nested(name2) {
      return this.tryNested(name2) ?? raise(`couldn't find nested class ${name2} in class ${this.type.name}`);
    }
    /** Allocates a new object of the current class and calls its default constructor. */
    new() {
      const object = this.alloc();
      const exceptionArray = Memory.alloc(Process.pointerSize);
      Il2Cpp3.exports.objectInitialize(object, exceptionArray);
      const exception = exceptionArray.readPointer();
      if (!exception.isNull()) {
        raise(new Il2Cpp3.Object(exception).toString());
      }
      return object;
    }
    /** Gets the field with the given name. */
    tryField(name2) {
      return new Il2Cpp3.Field(Il2Cpp3.exports.classGetFieldFromName(this, Memory.allocUtf8String(name2))).asNullable();
    }
    /** Gets the method with the given name and parameter count. */
    tryMethod(name2, parameterCount = -1) {
      return new Il2Cpp3.Method(Il2Cpp3.exports.classGetMethodFromName(this, Memory.allocUtf8String(name2), parameterCount)).asNullable();
    }
    /** Gets the nested class with the given name. */
    tryNested(name2) {
      return this.nestedClasses.find((_) => _.name == name2);
    }
    /** */
    toString() {
      const inherited = [this.parent].concat(this.interfaces);
      return `// ${this.assemblyName}
${this.isEnum ? `enum` : this.isStruct ? `struct` : this.isInterface ? `interface` : `class`} ${this.type.name}${inherited ? ` : ${inherited.map((_) => _?.type.name).join(`, `)}` : ``}
{
    ${this.fields.join(`
    `)}
    ${this.methods.join(`
    `)}
}`;
    }
    /** Executes a callback for every defined class. */
    static enumerate(block) {
      const callback = new NativeCallback((_) => block(new Il2Cpp3.Class(_)), "void", ["pointer", "pointer"]);
      return Il2Cpp3.exports.classForEach(callback, NULL);
    }
  };
  __decorate([
    lazy
  ], Class.prototype, "arrayClass", null);
  __decorate([
    lazy
  ], Class.prototype, "arrayElementSize", null);
  __decorate([
    lazy
  ], Class.prototype, "assemblyName", null);
  __decorate([
    lazy
  ], Class.prototype, "declaringClass", null);
  __decorate([
    lazy
  ], Class.prototype, "baseType", null);
  __decorate([
    lazy
  ], Class.prototype, "elementClass", null);
  __decorate([
    lazy
  ], Class.prototype, "fields", null);
  __decorate([
    lazy
  ], Class.prototype, "flags", null);
  __decorate([
    lazy
  ], Class.prototype, "fullName", null);
  __decorate([
    lazy
  ], Class.prototype, "generics", null);
  __decorate([
    lazy
  ], Class.prototype, "hasReferences", null);
  __decorate([
    lazy
  ], Class.prototype, "hasStaticConstructor", null);
  __decorate([
    lazy
  ], Class.prototype, "image", null);
  __decorate([
    lazy
  ], Class.prototype, "instanceSize", null);
  __decorate([
    lazy
  ], Class.prototype, "isAbstract", null);
  __decorate([
    lazy
  ], Class.prototype, "isBlittable", null);
  __decorate([
    lazy
  ], Class.prototype, "isEnum", null);
  __decorate([
    lazy
  ], Class.prototype, "isGeneric", null);
  __decorate([
    lazy
  ], Class.prototype, "isInflated", null);
  __decorate([
    lazy
  ], Class.prototype, "isInterface", null);
  __decorate([
    lazy
  ], Class.prototype, "isValueType", null);
  __decorate([
    lazy
  ], Class.prototype, "interfaces", null);
  __decorate([
    lazy
  ], Class.prototype, "methods", null);
  __decorate([
    lazy
  ], Class.prototype, "name", null);
  __decorate([
    lazy
  ], Class.prototype, "namespace", null);
  __decorate([
    lazy
  ], Class.prototype, "nestedClasses", null);
  __decorate([
    lazy
  ], Class.prototype, "parent", null);
  __decorate([
    lazy
  ], Class.prototype, "pointerClass", null);
  __decorate([
    lazy
  ], Class.prototype, "rank", null);
  __decorate([
    lazy
  ], Class.prototype, "staticFieldsData", null);
  __decorate([
    lazy
  ], Class.prototype, "valueTypeSize", null);
  __decorate([
    lazy
  ], Class.prototype, "type", null);
  Class = __decorate([
    recycle
  ], Class);
  Il2Cpp3.Class = Class;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  function delegate(klass, block) {
    const SystemDelegate = Il2Cpp3.corlib.class("System.Delegate");
    const SystemMulticastDelegate = Il2Cpp3.corlib.class("System.MulticastDelegate");
    if (!SystemDelegate.isAssignableFrom(klass)) {
      raise(`cannot create a delegate for ${klass.type.name} as it's a non-delegate class`);
    }
    if (klass.equals(SystemDelegate) || klass.equals(SystemMulticastDelegate)) {
      raise(`cannot create a delegate for neither ${SystemDelegate.type.name} nor ${SystemMulticastDelegate.type.name}, use a subclass instead`);
    }
    const delegate2 = klass.alloc();
    const key = delegate2.handle.toString();
    const Invoke = delegate2.tryMethod("Invoke") ?? raise(`cannot create a delegate for ${klass.type.name}, there is no Invoke method`);
    delegate2.method(".ctor").invoke(delegate2, Invoke.handle);
    const callback = Invoke.wrap(block);
    delegate2.field("method_ptr").value = callback;
    delegate2.field("invoke_impl").value = callback;
    Il2Cpp3._callbacksToKeepAlive[key] = callback;
    return delegate2;
  }
  Il2Cpp3.delegate = delegate;
  Il2Cpp3._callbacksToKeepAlive = {};
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  let Domain = class Domain extends NativeStruct {
    /** Gets the assemblies that have been loaded into the execution context of the application domain. */
    get assemblies() {
      let handles = readNativeList((_) => Il2Cpp3.exports.domainGetAssemblies(this, _));
      if (handles.length == 0) {
        const assemblyObjects = this.object.method("GetAssemblies").overload().invoke();
        handles = globalThis.Array.from(assemblyObjects).map((_) => _.field("_mono_assembly").value);
      }
      return handles.map((_) => new Il2Cpp3.Assembly(_));
    }
    /** Gets the encompassing object of the application domain. */
    get object() {
      return Il2Cpp3.corlib.class("System.AppDomain").method("get_CurrentDomain").invoke();
    }
    /** Opens and loads the assembly with the given name. */
    assembly(name2) {
      return this.tryAssembly(name2) ?? raise(`couldn't find assembly ${name2}`);
    }
    /** Attached a new thread to the application domain. */
    attach() {
      return new Il2Cpp3.Thread(Il2Cpp3.exports.threadAttach(this));
    }
    /** Opens and loads the assembly with the given name. */
    tryAssembly(name2) {
      return new Il2Cpp3.Assembly(Il2Cpp3.exports.domainGetAssemblyFromName(this, Memory.allocUtf8String(name2))).asNullable();
    }
  };
  __decorate([
    lazy
  ], Domain.prototype, "assemblies", null);
  __decorate([
    lazy
  ], Domain.prototype, "object", null);
  Domain = __decorate([
    recycle
  ], Domain);
  Il2Cpp3.Domain = Domain;
  getter(Il2Cpp3, "domain", () => {
    return new Il2Cpp3.Domain(Il2Cpp3.exports.domainGet());
  }, lazy);
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class Field extends NativeStruct {
    /** Gets the class in which this field is defined. */
    get class() {
      return new Il2Cpp3.Class(Il2Cpp3.exports.fieldGetClass(this));
    }
    /** Gets the flags of the current field. */
    get flags() {
      return Il2Cpp3.exports.fieldGetFlags(this);
    }
    /** Determines whether this field value is known at compile time. */
    get isLiteral() {
      return (this.flags & 64) != 0;
    }
    /** Determines whether this field is static. */
    get isStatic() {
      return (this.flags & 16) != 0;
    }
    /** Determines whether this field is thread static. */
    get isThreadStatic() {
      const offset = Il2Cpp3.corlib.class("System.AppDomain").field("type_resolve_in_progress").offset;
      getter(Il2Cpp3.Field.prototype, "isThreadStatic", function() {
        return this.offset == offset;
      }, lazy);
      return this.isThreadStatic;
    }
    /** Gets the access modifier of this field. */
    get modifier() {
      switch (this.flags & 7) {
        case 1:
          return "private";
        case 2:
          return "private protected";
        case 3:
          return "internal";
        case 4:
          return "protected";
        case 5:
          return "protected internal";
        case 6:
          return "public";
      }
    }
    /** Gets the name of this field. */
    get name() {
      return Il2Cpp3.exports.fieldGetName(this).readUtf8String();
    }
    /** Gets the offset of this field, calculated as the difference with its owner virtual address. */
    get offset() {
      return Il2Cpp3.exports.fieldGetOffset(this);
    }
    /** Gets the type of this field. */
    get type() {
      return new Il2Cpp3.Type(Il2Cpp3.exports.fieldGetType(this));
    }
    /** Gets the value of this field. */
    get value() {
      if (!this.isStatic) {
        raise(`cannot access instance field ${this.class.type.name}::${this.name} from a class, use an object instead`);
      }
      const handle = Memory.alloc(Process.pointerSize);
      Il2Cpp3.exports.fieldGetStaticValue(this.handle, handle);
      return Il2Cpp3.read(handle, this.type);
    }
    /** Sets the value of this field. Thread static or literal values cannot be altered yet. */
    set value(value) {
      if (!this.isStatic) {
        raise(`cannot access instance field ${this.class.type.name}::${this.name} from a class, use an object instead`);
      }
      if (this.isThreadStatic || this.isLiteral) {
        raise(`cannot write the value of field ${this.name} as it's thread static or literal`);
      }
      const handle = (
        // pointer-like values should be passed as-is, but boxed
        // value types (primitives included) must be unboxed first
        value instanceof Il2Cpp3.Object && this.type.class.isValueType ? value.unbox() : value instanceof NativeStruct ? value.handle : value instanceof NativePointer ? value : Il2Cpp3.write(Memory.alloc(this.type.class.valueTypeSize), value, this.type)
      );
      Il2Cpp3.exports.fieldSetStaticValue(this.handle, handle);
    }
    /** */
    toString() {
      return `${this.isThreadStatic ? `[ThreadStatic] ` : ``}${this.isStatic ? `static ` : ``}${this.type.name} ${this.name}${this.isLiteral ? ` = ${this.type.class.isEnum ? Il2Cpp3.read(this.value.handle, this.type.class.baseType) : this.value}` : ``};${this.isThreadStatic || this.isLiteral ? `` : ` // 0x${this.offset.toString(16)}`}`;
    }
    /**
     * @internal
     * Binds the current field to a {@link Il2Cpp.Object} or a
     * {@link Il2Cpp.ValueType} (also known as *instances*), so that it is
     * possible to retrieve its value - see {@link Il2Cpp.Field.value} for
     * details. \
     * Binding a static field is forbidden.
     */
    bind(instance) {
      if (this.isStatic) {
        raise(`cannot bind static field ${this.class.type.name}::${this.name} to an instance`);
      }
      const offset = this.offset - (instance instanceof Il2Cpp3.ValueType ? Il2Cpp3.Object.headerSize : 0);
      return new Proxy(this, {
        get(target, property) {
          if (property == "value") {
            return Il2Cpp3.read(instance.handle.add(offset), target.type);
          }
          return Reflect.get(target, property);
        },
        set(target, property, value) {
          if (property == "value") {
            Il2Cpp3.write(instance.handle.add(offset), value, target.type);
            return true;
          }
          return Reflect.set(target, property, value);
        }
      });
    }
  }
  __decorate([
    lazy
  ], Field.prototype, "class", null);
  __decorate([
    lazy
  ], Field.prototype, "flags", null);
  __decorate([
    lazy
  ], Field.prototype, "isLiteral", null);
  __decorate([
    lazy
  ], Field.prototype, "isStatic", null);
  __decorate([
    lazy
  ], Field.prototype, "isThreadStatic", null);
  __decorate([
    lazy
  ], Field.prototype, "modifier", null);
  __decorate([
    lazy
  ], Field.prototype, "name", null);
  __decorate([
    lazy
  ], Field.prototype, "offset", null);
  __decorate([
    lazy
  ], Field.prototype, "type", null);
  Il2Cpp3.Field = Field;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class GCHandle {
    handle;
    /** @internal */
    constructor(handle) {
      this.handle = handle;
    }
    /** Gets the object associated to this handle. */
    get target() {
      return new Il2Cpp3.Object(Il2Cpp3.exports.gcHandleGetTarget(this.handle)).asNullable();
    }
    /** Frees this handle. */
    free() {
      return Il2Cpp3.exports.gcHandleFree(this.handle);
    }
  }
  Il2Cpp3.GCHandle = GCHandle;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  let Image = class Image extends NativeStruct {
    /** Gets the assembly in which the current image is defined. */
    get assembly() {
      return new Il2Cpp3.Assembly(Il2Cpp3.exports.imageGetAssembly(this));
    }
    /** Gets the amount of classes defined in this image. */
    get classCount() {
      if (Il2Cpp3.unityVersionIsBelow201830) {
        return this.classes.length;
      } else {
        return Il2Cpp3.exports.imageGetClassCount(this);
      }
    }
    /** Gets the classes defined in this image. */
    get classes() {
      if (Il2Cpp3.unityVersionIsBelow201830) {
        const types = this.assembly.object.method("GetTypes").invoke(false);
        const classes = globalThis.Array.from(types, (_) => new Il2Cpp3.Class(Il2Cpp3.exports.classFromObject(_)));
        const Module = this.tryClass("<Module>");
        if (Module) {
          classes.unshift(Module);
        }
        return classes;
      } else {
        return globalThis.Array.from(globalThis.Array(this.classCount), (_, i) => new Il2Cpp3.Class(Il2Cpp3.exports.imageGetClass(this, i)));
      }
    }
    /** Gets the name of this image. */
    get name() {
      return Il2Cpp3.exports.imageGetName(this).readUtf8String();
    }
    /** Gets the class with the specified name defined in this image. */
    class(name2) {
      return this.tryClass(name2) ?? raise(`couldn't find class ${name2} in assembly ${this.name}`);
    }
    /** Gets the class with the specified name defined in this image. */
    tryClass(name2) {
      const dotIndex = name2.lastIndexOf(".");
      const classNamespace = Memory.allocUtf8String(dotIndex == -1 ? "" : name2.slice(0, dotIndex));
      const className = Memory.allocUtf8String(name2.slice(dotIndex + 1));
      return new Il2Cpp3.Class(Il2Cpp3.exports.classFromName(this, classNamespace, className)).asNullable();
    }
  };
  __decorate([
    lazy
  ], Image.prototype, "assembly", null);
  __decorate([
    lazy
  ], Image.prototype, "classCount", null);
  __decorate([
    lazy
  ], Image.prototype, "classes", null);
  __decorate([
    lazy
  ], Image.prototype, "name", null);
  Image = __decorate([
    recycle
  ], Image);
  Il2Cpp3.Image = Image;
  getter(Il2Cpp3, "corlib", () => {
    return new Il2Cpp3.Image(Il2Cpp3.exports.getCorlib());
  }, lazy);
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class MemorySnapshot extends NativeStruct {
    /** Captures a memory snapshot. */
    static capture() {
      return new Il2Cpp3.MemorySnapshot();
    }
    /** Creates a memory snapshot with the given handle. */
    constructor(handle = Il2Cpp3.exports.memorySnapshotCapture()) {
      super(handle);
    }
    /** Gets any initialized class. */
    get classes() {
      return readNativeIterator((_) => Il2Cpp3.exports.memorySnapshotGetClasses(this, _)).map((_) => new Il2Cpp3.Class(_));
    }
    /** Gets the objects tracked by this memory snapshot. */
    get objects() {
      return readNativeList((_) => Il2Cpp3.exports.memorySnapshotGetObjects(this, _)).filter((_) => !_.isNull()).map((_) => new Il2Cpp3.Object(_));
    }
    /** Frees this memory snapshot. */
    free() {
      Il2Cpp3.exports.memorySnapshotFree(this);
    }
  }
  __decorate([
    lazy
  ], MemorySnapshot.prototype, "classes", null);
  __decorate([
    lazy
  ], MemorySnapshot.prototype, "objects", null);
  Il2Cpp3.MemorySnapshot = MemorySnapshot;
  function memorySnapshot(block) {
    const memorySnapshot2 = Il2Cpp3.MemorySnapshot.capture();
    const result = block(memorySnapshot2);
    memorySnapshot2.free();
    return result;
  }
  Il2Cpp3.memorySnapshot = memorySnapshot;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class Method extends NativeStruct {
    /** Gets the class in which this method is defined. */
    get class() {
      return new Il2Cpp3.Class(Il2Cpp3.exports.methodGetClass(this));
    }
    /** Gets the flags of the current method. */
    get flags() {
      return Il2Cpp3.exports.methodGetFlags(this, NULL);
    }
    /** Gets the implementation flags of the current method. */
    get implementationFlags() {
      const implementationFlagsPointer = Memory.alloc(Process.pointerSize);
      Il2Cpp3.exports.methodGetFlags(this, implementationFlagsPointer);
      return implementationFlagsPointer.readU32();
    }
    /** */
    get fridaSignature() {
      const types = [];
      for (const parameter of this.parameters) {
        types.push(parameter.type.fridaAlias);
      }
      if (!this.isStatic || Il2Cpp3.unityVersionIsBelow201830) {
        types.unshift("pointer");
      }
      if (this.isInflated) {
        types.push("pointer");
      }
      return types;
    }
    /** Gets the generic parameters of this generic method. */
    get generics() {
      if (!this.isGeneric && !this.isInflated) {
        return [];
      }
      const types = this.object.method("GetGenericArguments").invoke();
      return globalThis.Array.from(types).map((_) => new Il2Cpp3.Class(Il2Cpp3.exports.classFromObject(_)));
    }
    /** Determines whether this method is external. */
    get isExternal() {
      return (this.implementationFlags & 4096) != 0;
    }
    /** Determines whether this method is generic. */
    get isGeneric() {
      return !!Il2Cpp3.exports.methodIsGeneric(this);
    }
    /** Determines whether this method is inflated (generic with a concrete type parameter). */
    get isInflated() {
      return !!Il2Cpp3.exports.methodIsInflated(this);
    }
    /** Determines whether this method is static. */
    get isStatic() {
      return !Il2Cpp3.exports.methodIsInstance(this);
    }
    /** Determines whether this method is synchronized. */
    get isSynchronized() {
      return (this.implementationFlags & 32) != 0;
    }
    /** Gets the access modifier of this method. */
    get modifier() {
      switch (this.flags & 7) {
        case 1:
          return "private";
        case 2:
          return "private protected";
        case 3:
          return "internal";
        case 4:
          return "protected";
        case 5:
          return "protected internal";
        case 6:
          return "public";
      }
    }
    /** Gets the name of this method. */
    get name() {
      return Il2Cpp3.exports.methodGetName(this).readUtf8String();
    }
    /** @internal */
    get nativeFunction() {
      return new NativeFunction(this.virtualAddress, this.returnType.fridaAlias, this.fridaSignature);
    }
    /** Gets the encompassing object of the current method. */
    get object() {
      return new Il2Cpp3.Object(Il2Cpp3.exports.methodGetObject(this, NULL));
    }
    /** Gets the amount of parameters of this method. */
    get parameterCount() {
      return Il2Cpp3.exports.methodGetParameterCount(this);
    }
    /** Gets the parameters of this method. */
    get parameters() {
      return globalThis.Array.from(globalThis.Array(this.parameterCount), (_, i) => {
        const parameterName = Il2Cpp3.exports.methodGetParameterName(this, i).readUtf8String();
        const parameterType = Il2Cpp3.exports.methodGetParameterType(this, i);
        return new Il2Cpp3.Parameter(parameterName, i, new Il2Cpp3.Type(parameterType));
      });
    }
    /** Gets the relative virtual address (RVA) of this method. */
    get relativeVirtualAddress() {
      return this.virtualAddress.sub(Il2Cpp3.module.base);
    }
    /** Gets the return type of this method. */
    get returnType() {
      return new Il2Cpp3.Type(Il2Cpp3.exports.methodGetReturnType(this));
    }
    /** Gets the virtual address (VA) of this method. */
    get virtualAddress() {
      const FilterTypeName = Il2Cpp3.corlib.class("System.Reflection.Module").initialize().field("FilterTypeName").value;
      const FilterTypeNameMethodPointer = FilterTypeName.field("method_ptr").value;
      const FilterTypeNameMethod = FilterTypeName.field("method").value;
      const offset = FilterTypeNameMethod.offsetOf((_) => _.readPointer().equals(FilterTypeNameMethodPointer)) ?? raise("couldn't find the virtual address offset in the native method struct");
      getter(Il2Cpp3.Method.prototype, "virtualAddress", function() {
        return this.handle.add(offset).readPointer();
      }, lazy);
      Il2Cpp3.corlib.class("System.Reflection.Module").method(".cctor").invoke();
      return this.virtualAddress;
    }
    /** Replaces the body of this method. */
    set implementation(block) {
      try {
        Interceptor.replace(this.virtualAddress, this.wrap(block));
      } catch (e) {
        switch (e.message) {
          case "access violation accessing 0x0":
            raise(`couldn't set implementation for method ${this.name} as it has a NULL virtual address`);
          case /unable to intercept function at \w+; please file a bug/.exec(e.message)?.input:
            warn(`couldn't set implementation for method ${this.name} as it may be a thunk`);
            break;
          case "already replaced this function":
            warn(`couldn't set implementation for method ${this.name} as it has already been replaced by a thunk`);
            break;
          default:
            throw e;
        }
      }
    }
    /** Creates a generic instance of the current generic method. */
    inflate(...classes) {
      if (!this.isGeneric || this.generics.length != classes.length) {
        for (const method of this.overloads()) {
          if (method.isGeneric && method.generics.length == classes.length) {
            return method.inflate(...classes);
          }
        }
        raise(`could not find inflatable signature of method ${this.name} with ${classes.length} generic parameter(s)`);
      }
      const types = classes.map((_) => _.type.object);
      const typeArray = Il2Cpp3.array(Il2Cpp3.corlib.class("System.Type"), types);
      const inflatedMethodObject = this.object.method("MakeGenericMethod", 1).invoke(typeArray);
      return new Il2Cpp3.Method(inflatedMethodObject.field("mhandle").value);
    }
    /** Invokes this method. */
    invoke(...parameters) {
      if (!this.isStatic) {
        raise(`cannot invoke non-static method ${this.name} as it must be invoked throught a Il2Cpp.Object, not a Il2Cpp.Class`);
      }
      return this.invokeRaw(NULL, ...parameters);
    }
    /** @internal */
    invokeRaw(instance, ...parameters) {
      const allocatedParameters = parameters.map(Il2Cpp3.toFridaValue);
      if (!this.isStatic || Il2Cpp3.unityVersionIsBelow201830) {
        allocatedParameters.unshift(instance);
      }
      if (this.isInflated) {
        allocatedParameters.push(this.handle);
      }
      try {
        const returnValue = this.nativeFunction(...allocatedParameters);
        return Il2Cpp3.fromFridaValue(returnValue, this.returnType);
      } catch (e) {
        if (e == null) {
          raise("an unexpected native invocation exception occurred, this is due to parameter types mismatch");
        }
        switch (e.message) {
          case "bad argument count":
            raise(`couldn't invoke method ${this.name} as it needs ${this.parameterCount} parameter(s), not ${parameters.length}`);
          case "expected a pointer":
          case "expected number":
          case "expected array with fields":
            raise(`couldn't invoke method ${this.name} using incorrect parameter types`);
        }
        throw e;
      }
    }
    /** Gets the overloaded method with the given parameter types. */
    overload(...typeNamesOrClasses) {
      const method = this.tryOverload(...typeNamesOrClasses);
      return method ?? raise(`couldn't find overloaded method ${this.name}(${typeNamesOrClasses.map((_) => _ instanceof Il2Cpp3.Class ? _.type.name : _)})`);
    }
    /** @internal */
    *overloads() {
      for (const klass of this.class.hierarchy()) {
        for (const method of klass.methods) {
          if (this.name == method.name) {
            yield method;
          }
        }
      }
    }
    /** Gets the parameter with the given name. */
    parameter(name2) {
      return this.tryParameter(name2) ?? raise(`couldn't find parameter ${name2} in method ${this.name}`);
    }
    /** Restore the original method implementation. */
    revert() {
      Interceptor.revert(this.virtualAddress);
      Interceptor.flush();
    }
    /** Gets the overloaded method with the given parameter types. */
    tryOverload(...typeNamesOrClasses) {
      const minScore = typeNamesOrClasses.length * 1;
      const maxScore = typeNamesOrClasses.length * 2;
      let candidate = void 0;
      loop: for (const method of this.overloads()) {
        if (method.parameterCount != typeNamesOrClasses.length)
          continue;
        let score = 0;
        let i = 0;
        for (const parameter of method.parameters) {
          const desiredTypeNameOrClass = typeNamesOrClasses[i];
          if (desiredTypeNameOrClass instanceof Il2Cpp3.Class) {
            if (parameter.type.is(desiredTypeNameOrClass.type)) {
              score += 2;
            } else if (parameter.type.class.isAssignableFrom(desiredTypeNameOrClass)) {
              score += 1;
            } else {
              continue loop;
            }
          } else if (parameter.type.name == desiredTypeNameOrClass) {
            score += 2;
          } else {
            continue loop;
          }
          i++;
        }
        if (score < minScore) {
          continue;
        } else if (score == maxScore) {
          return method;
        } else if (candidate == void 0 || score > candidate[0]) {
          candidate = [score, method];
        } else if (score == candidate[0]) {
          let i2 = 0;
          for (const parameter of candidate[1].parameters) {
            if (parameter.type.class.isAssignableFrom(method.parameters[i2].type.class)) {
              candidate = [score, method];
              continue loop;
            }
            i2++;
          }
        }
      }
      return candidate?.[1];
    }
    /** Gets the parameter with the given name. */
    tryParameter(name2) {
      return this.parameters.find((_) => _.name == name2);
    }
    /** */
    toString() {
      return `${this.isStatic ? `static ` : ``}${this.returnType.name} ${this.name}${this.generics.length > 0 ? `<${this.generics.map((_) => _.type.name).join(",")}>` : ""}(${this.parameters.join(`, `)});${this.virtualAddress.isNull() ? `` : ` // 0x${this.relativeVirtualAddress.toString(16).padStart(8, `0`)}`}`;
    }
    /**
     * @internal
     * Binds the current method to a {@link Il2Cpp.Object} or a
     * {@link Il2Cpp.ValueType} (also known as *instances*), so that it is
     * possible to invoke it - see {@link Il2Cpp.Method.invoke} for
     * details. \
     * Binding a static method is forbidden.
     */
    bind(instance) {
      if (this.isStatic) {
        raise(`cannot bind static method ${this.class.type.name}::${this.name} to an instance`);
      }
      return new Proxy(this, {
        get(target, property, receiver) {
          switch (property) {
            case "invoke":
              const handle = instance instanceof Il2Cpp3.ValueType ? target.class.isValueType ? instance.handle.sub(structMethodsRequireObjectInstances() ? Il2Cpp3.Object.headerSize : 0) : raise(`cannot invoke method ${target.class.type.name}::${target.name} against a value type, you must box it first`) : target.class.isValueType ? instance.handle.add(structMethodsRequireObjectInstances() ? 0 : Il2Cpp3.Object.headerSize) : instance.handle;
              return target.invokeRaw.bind(target, handle);
            case "overloads":
              return function* () {
                for (const method of target[property]()) {
                  if (!method.isStatic) {
                    yield method;
                  }
                }
              };
            case "inflate":
            case "overload":
            case "tryOverload":
              const member = Reflect.get(target, property).bind(receiver);
              return function(...args) {
                return member(...args)?.bind(instance);
              };
          }
          return Reflect.get(target, property);
        }
      });
    }
    /** @internal */
    wrap(block) {
      const startIndex = +!this.isStatic | +Il2Cpp3.unityVersionIsBelow201830;
      return new NativeCallback((...args) => {
        const thisObject = this.isStatic ? this.class : this.class.isValueType ? new Il2Cpp3.ValueType(args[0].add(structMethodsRequireObjectInstances() ? Il2Cpp3.Object.headerSize : 0), this.class.type) : new Il2Cpp3.Object(args[0]);
        const parameters = this.parameters.map((_, i) => Il2Cpp3.fromFridaValue(args[i + startIndex], _.type));
        const result = block.call(thisObject, ...parameters);
        return Il2Cpp3.toFridaValue(result);
      }, this.returnType.fridaAlias, this.fridaSignature);
    }
  }
  __decorate([
    lazy
  ], Method.prototype, "class", null);
  __decorate([
    lazy
  ], Method.prototype, "flags", null);
  __decorate([
    lazy
  ], Method.prototype, "implementationFlags", null);
  __decorate([
    lazy
  ], Method.prototype, "fridaSignature", null);
  __decorate([
    lazy
  ], Method.prototype, "generics", null);
  __decorate([
    lazy
  ], Method.prototype, "isExternal", null);
  __decorate([
    lazy
  ], Method.prototype, "isGeneric", null);
  __decorate([
    lazy
  ], Method.prototype, "isInflated", null);
  __decorate([
    lazy
  ], Method.prototype, "isStatic", null);
  __decorate([
    lazy
  ], Method.prototype, "isSynchronized", null);
  __decorate([
    lazy
  ], Method.prototype, "modifier", null);
  __decorate([
    lazy
  ], Method.prototype, "name", null);
  __decorate([
    lazy
  ], Method.prototype, "nativeFunction", null);
  __decorate([
    lazy
  ], Method.prototype, "object", null);
  __decorate([
    lazy
  ], Method.prototype, "parameterCount", null);
  __decorate([
    lazy
  ], Method.prototype, "parameters", null);
  __decorate([
    lazy
  ], Method.prototype, "relativeVirtualAddress", null);
  __decorate([
    lazy
  ], Method.prototype, "returnType", null);
  Il2Cpp3.Method = Method;
  let structMethodsRequireObjectInstances = () => {
    const object = Il2Cpp3.corlib.class("System.Int64").alloc();
    object.field("m_value").value = 3735928559;
    const result = object.method("Equals", 1).overload(object.class).invokeRaw(object, 3735928559);
    return (structMethodsRequireObjectInstances = () => result)();
  };
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class Object3 extends NativeStruct {
    /** Gets the Il2CppObject struct size, possibly equal to `Process.pointerSize * 2`. */
    static get headerSize() {
      return Il2Cpp3.corlib.class("System.Object").instanceSize;
    }
    /**
     * Returns the same object, but having its parent class as class.
     * It basically is the C# `base` keyword, so that parent members can be
     * accessed.
     *
     * **Example** \
     * Consider the following classes:
     * ```csharp
     * class Foo
     * {
     *     int foo()
     *     {
     *          return 1;
     *     }
     * }
     * class Bar : Foo
     * {
     *     new int foo()
     *     {
     *          return 2;
     *     }
     * }
     * ```
     * then:
     * ```ts
     * const Bar: Il2Cpp.Class = ...;
     * const bar = Bar.new();
     *
     * console.log(bar.foo()); // 2
     * console.log(bar.base.foo()); // 1
     * ```
     */
    get base() {
      if (this.class.parent == null) {
        raise(`class ${this.class.type.name} has no parent`);
      }
      return new Proxy(this, {
        get(target, property, receiver) {
          if (property == "class") {
            return Reflect.get(target, property).parent;
          } else if (property == "base") {
            return Reflect.getOwnPropertyDescriptor(Il2Cpp3.Object.prototype, property).get.bind(receiver)();
          }
          return Reflect.get(target, property);
        }
      });
    }
    /** Gets the class of this object. */
    get class() {
      return new Il2Cpp3.Class(Il2Cpp3.exports.objectGetClass(this));
    }
    /** Returns a monitor for this object. */
    get monitor() {
      return new Il2Cpp3.Object.Monitor(this);
    }
    /** Gets the size of the current object. */
    get size() {
      return Il2Cpp3.exports.objectGetSize(this);
    }
    /** Gets the non-static field with the given name of the current class hierarchy. */
    field(name2) {
      return this.tryField(name2) ?? raise(`couldn't find non-static field ${name2} in hierarchy of class ${this.class.type.name}`);
    }
    /** Gets the non-static method with the given name (and optionally parameter count) of the current class hierarchy. */
    method(name2, parameterCount = -1) {
      return this.tryMethod(name2, parameterCount) ?? raise(`couldn't find non-static method ${name2} in hierarchy of class ${this.class.type.name}`);
    }
    /** Creates a reference to this object. */
    ref(pin) {
      return new Il2Cpp3.GCHandle(Il2Cpp3.exports.gcHandleNew(this, +pin));
    }
    /** Gets the correct virtual method from the given virtual method. */
    virtualMethod(method) {
      return new Il2Cpp3.Method(Il2Cpp3.exports.objectGetVirtualMethod(this, method)).bind(this);
    }
    /** Gets the non-static field with the given name of the current class hierarchy, if it exists. */
    tryField(name2) {
      const field = this.class.tryField(name2);
      if (field?.isStatic) {
        for (const klass of this.class.hierarchy({ includeCurrent: false })) {
          for (const field2 of klass.fields) {
            if (field2.name == name2 && !field2.isStatic) {
              return field2.bind(this);
            }
          }
        }
        return void 0;
      }
      return field?.bind(this);
    }
    /** Gets the non-static method with the given name (and optionally parameter count) of the current class hierarchy, if it exists. */
    tryMethod(name2, parameterCount = -1) {
      const method = this.class.tryMethod(name2, parameterCount);
      if (method?.isStatic) {
        for (const klass of this.class.hierarchy()) {
          for (const method2 of klass.methods) {
            if (method2.name == name2 && !method2.isStatic && (parameterCount < 0 || method2.parameterCount == parameterCount)) {
              return method2.bind(this);
            }
          }
        }
        return void 0;
      }
      return method?.bind(this);
    }
    /** */
    toString() {
      return this.isNull() ? "null" : this.method("ToString", 0).invoke().content ?? "null";
    }
    /** Unboxes the value type (either a primitive, a struct or an enum) out of this object. */
    unbox() {
      return this.class.isValueType ? new Il2Cpp3.ValueType(Il2Cpp3.exports.objectUnbox(this), this.class.type) : raise(`couldn't unbox instances of ${this.class.type.name} as they are not value types`);
    }
    /** Creates a weak reference to this object. */
    weakRef(trackResurrection) {
      return new Il2Cpp3.GCHandle(Il2Cpp3.exports.gcHandleNewWeakRef(this, +trackResurrection));
    }
  }
  __decorate([
    lazy
  ], Object3.prototype, "class", null);
  __decorate([
    lazy
  ], Object3.prototype, "size", null);
  __decorate([
    lazy
  ], Object3, "headerSize", null);
  Il2Cpp3.Object = Object3;
  (function(Object4) {
    class Monitor {
      handle;
      /** @internal */
      constructor(handle) {
        this.handle = handle;
      }
      /** Acquires an exclusive lock on the current object. */
      enter() {
        return Il2Cpp3.exports.monitorEnter(this.handle);
      }
      /** Release an exclusive lock on the current object. */
      exit() {
        return Il2Cpp3.exports.monitorExit(this.handle);
      }
      /** Notifies a thread in the waiting queue of a change in the locked object's state. */
      pulse() {
        return Il2Cpp3.exports.monitorPulse(this.handle);
      }
      /** Notifies all waiting threads of a change in the object's state. */
      pulseAll() {
        return Il2Cpp3.exports.monitorPulseAll(this.handle);
      }
      /** Attempts to acquire an exclusive lock on the current object. */
      tryEnter(timeout) {
        return !!Il2Cpp3.exports.monitorTryEnter(this.handle, timeout);
      }
      /** Releases the lock on an object and attempts to block the current thread until it reacquires the lock. */
      tryWait(timeout) {
        return !!Il2Cpp3.exports.monitorTryWait(this.handle, timeout);
      }
      /** Releases the lock on an object and blocks the current thread until it reacquires the lock. */
      wait() {
        return Il2Cpp3.exports.monitorWait(this.handle);
      }
    }
    Object4.Monitor = Monitor;
  })(Object3 = Il2Cpp3.Object || (Il2Cpp3.Object = {}));
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class Parameter {
    /** Name of this parameter. */
    name;
    /** Position of this parameter. */
    position;
    /** Type of this parameter. */
    type;
    constructor(name2, position, type) {
      this.name = name2;
      this.position = position;
      this.type = type;
    }
    /** */
    toString() {
      return `${this.type.name} ${this.name}`;
    }
  }
  Il2Cpp3.Parameter = Parameter;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class Pointer extends NativeStruct {
    type;
    constructor(handle, type) {
      super(handle);
      this.type = type;
    }
    /** Gets the element at the given index. */
    get(index) {
      return Il2Cpp3.read(this.handle.add(index * this.type.class.arrayElementSize), this.type);
    }
    /** Reads the given amount of elements starting at the given offset. */
    read(length, offset = 0) {
      const values = new globalThis.Array(length);
      for (let i = 0; i < length; i++) {
        values[i] = this.get(i + offset);
      }
      return values;
    }
    /** Sets the given element at the given index */
    set(index, value) {
      Il2Cpp3.write(this.handle.add(index * this.type.class.arrayElementSize), value, this.type);
    }
    /** */
    toString() {
      return this.handle.toString();
    }
    /** Writes the given elements starting at the given index. */
    write(values, offset = 0) {
      for (let i = 0; i < values.length; i++) {
        this.set(i + offset, values[i]);
      }
    }
  }
  Il2Cpp3.Pointer = Pointer;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class Reference extends NativeStruct {
    type;
    constructor(handle, type) {
      super(handle);
      this.type = type;
    }
    /** Gets the element referenced by the current reference. */
    get value() {
      return Il2Cpp3.read(this.handle, this.type);
    }
    /** Sets the element referenced by the current reference. */
    set value(value) {
      Il2Cpp3.write(this.handle, value, this.type);
    }
    /** */
    toString() {
      return this.isNull() ? "null" : `->${this.value}`;
    }
  }
  Il2Cpp3.Reference = Reference;
  function reference(value, type) {
    const handle = Memory.alloc(Process.pointerSize);
    switch (typeof value) {
      case "boolean":
        return new Il2Cpp3.Reference(handle.writeS8(+value), Il2Cpp3.corlib.class("System.Boolean").type);
      case "number":
        switch (type?.enumValue) {
          case Il2Cpp3.Type.Enum.UBYTE:
            return new Il2Cpp3.Reference(handle.writeU8(value), type);
          case Il2Cpp3.Type.Enum.BYTE:
            return new Il2Cpp3.Reference(handle.writeS8(value), type);
          case Il2Cpp3.Type.Enum.CHAR:
          case Il2Cpp3.Type.Enum.USHORT:
            return new Il2Cpp3.Reference(handle.writeU16(value), type);
          case Il2Cpp3.Type.Enum.SHORT:
            return new Il2Cpp3.Reference(handle.writeS16(value), type);
          case Il2Cpp3.Type.Enum.UINT:
            return new Il2Cpp3.Reference(handle.writeU32(value), type);
          case Il2Cpp3.Type.Enum.INT:
            return new Il2Cpp3.Reference(handle.writeS32(value), type);
          case Il2Cpp3.Type.Enum.ULONG:
            return new Il2Cpp3.Reference(handle.writeU64(value), type);
          case Il2Cpp3.Type.Enum.LONG:
            return new Il2Cpp3.Reference(handle.writeS64(value), type);
          case Il2Cpp3.Type.Enum.FLOAT:
            return new Il2Cpp3.Reference(handle.writeFloat(value), type);
          case Il2Cpp3.Type.Enum.DOUBLE:
            return new Il2Cpp3.Reference(handle.writeDouble(value), type);
        }
      case "object":
        if (value instanceof Il2Cpp3.ValueType || value instanceof Il2Cpp3.Pointer) {
          return new Il2Cpp3.Reference(value.handle, value.type);
        } else if (value instanceof Il2Cpp3.Object) {
          return new Il2Cpp3.Reference(handle.writePointer(value), value.class.type);
        } else if (value instanceof Il2Cpp3.String || value instanceof Il2Cpp3.Array) {
          return new Il2Cpp3.Reference(handle.writePointer(value), value.object.class.type);
        } else if (value instanceof NativePointer) {
          switch (type?.enumValue) {
            case Il2Cpp3.Type.Enum.NUINT:
            case Il2Cpp3.Type.Enum.NINT:
              return new Il2Cpp3.Reference(handle.writePointer(value), type);
          }
        } else if (value instanceof Int64) {
          return new Il2Cpp3.Reference(handle.writeS64(value), Il2Cpp3.corlib.class("System.Int64").type);
        } else if (value instanceof UInt64) {
          return new Il2Cpp3.Reference(handle.writeU64(value), Il2Cpp3.corlib.class("System.UInt64").type);
        }
      default:
        raise(`couldn't create a reference to ${value} using an unhandled type ${type?.name}`);
    }
  }
  Il2Cpp3.reference = reference;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class String extends NativeStruct {
    /** Gets the content of this string. */
    get content() {
      return Il2Cpp3.exports.stringGetChars(this).readUtf16String(this.length);
    }
    /** @unsafe Sets the content of this string - it may write out of bounds! */
    set content(value) {
      const offset = Il2Cpp3.string("vfsfitvnm").handle.offsetOf((_) => _.readInt() == 9) ?? raise("couldn't find the length offset in the native string struct");
      globalThis.Object.defineProperty(Il2Cpp3.String.prototype, "content", {
        set(value2) {
          Il2Cpp3.exports.stringGetChars(this).writeUtf16String(value2 ?? "");
          this.handle.add(offset).writeS32(value2?.length ?? 0);
        }
      });
      this.content = value;
    }
    /** Gets the length of this string. */
    get length() {
      return Il2Cpp3.exports.stringGetLength(this);
    }
    /** Gets the encompassing object of the current string. */
    get object() {
      return new Il2Cpp3.Object(this);
    }
    /** */
    toString() {
      return this.isNull() ? "null" : `"${this.content}"`;
    }
  }
  Il2Cpp3.String = String;
  function string(content) {
    return new Il2Cpp3.String(Il2Cpp3.exports.stringNew(Memory.allocUtf8String(content ?? "")));
  }
  Il2Cpp3.string = string;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class Thread extends NativeStruct {
    /** Gets the native id of the current thread. */
    get id() {
      let get = function() {
        return this.internal.field("thread_id").value.toNumber();
      };
      if (Process.platform != "windows") {
        const currentThreadId = Process.getCurrentThreadId();
        const currentPosixThread = ptr(get.apply(Il2Cpp3.currentThread));
        const offset = currentPosixThread.offsetOf((_) => _.readS32() == currentThreadId, 1024) ?? raise(`couldn't find the offset for determining the kernel id of a posix thread`);
        const _get = get;
        get = function() {
          return ptr(_get.apply(this)).add(offset).readS32();
        };
      }
      getter(Il2Cpp3.Thread.prototype, "id", get, lazy);
      return this.id;
    }
    /** Gets the encompassing internal object (System.Threding.InternalThreead) of the current thread. */
    get internal() {
      return this.object.tryField("internal_thread")?.value ?? this.object;
    }
    /** Determines whether the current thread is the garbage collector finalizer one. */
    get isFinalizer() {
      return !Il2Cpp3.exports.threadIsVm(this);
    }
    /** Gets the managed id of the current thread. */
    get managedId() {
      return this.object.method("get_ManagedThreadId").invoke();
    }
    /** Gets the encompassing object of the current thread. */
    get object() {
      return new Il2Cpp3.Object(this);
    }
    /** @internal */
    get staticData() {
      return this.internal.field("static_data").value;
    }
    /** @internal */
    get synchronizationContext() {
      const get_ExecutionContext = this.object.tryMethod("GetMutableExecutionContext") ?? this.object.method("get_ExecutionContext");
      const executionContext = get_ExecutionContext.invoke();
      const synchronizationContext = executionContext.tryField("_syncContext")?.value ?? executionContext.tryMethod("get_SynchronizationContext")?.invoke() ?? this.tryLocalValue(Il2Cpp3.corlib.class("System.Threading.SynchronizationContext"));
      return synchronizationContext?.asNullable() ?? null;
    }
    /** Detaches the thread from the application domain. */
    detach() {
      return Il2Cpp3.exports.threadDetach(this);
    }
    /** Schedules a callback on the current thread. */
    schedule(block) {
      const Post = this.synchronizationContext?.tryMethod("Post");
      if (Post == null) {
        return Process.runOnThread(this.id, block);
      }
      return new Promise((resolve) => {
        const delegate = Il2Cpp3.delegate(Il2Cpp3.corlib.class("System.Threading.SendOrPostCallback"), () => {
          const result = block();
          setImmediate(() => resolve(result));
        });
        Script.bindWeak(globalThis, () => {
          delegate.field("method_ptr").value = delegate.field("invoke_impl").value = Il2Cpp3.exports.domainGet;
        });
        Post.invoke(delegate, NULL);
      });
    }
    /** @internal */
    tryLocalValue(klass) {
      for (let i = 0; i < 16; i++) {
        const base = this.staticData.add(i * Process.pointerSize).readPointer();
        if (!base.isNull()) {
          const object = new Il2Cpp3.Object(base.readPointer()).asNullable();
          if (object?.class?.isSubclassOf(klass, false)) {
            return object;
          }
        }
      }
    }
  }
  __decorate([
    lazy
  ], Thread.prototype, "internal", null);
  __decorate([
    lazy
  ], Thread.prototype, "isFinalizer", null);
  __decorate([
    lazy
  ], Thread.prototype, "managedId", null);
  __decorate([
    lazy
  ], Thread.prototype, "object", null);
  __decorate([
    lazy
  ], Thread.prototype, "staticData", null);
  __decorate([
    lazy
  ], Thread.prototype, "synchronizationContext", null);
  Il2Cpp3.Thread = Thread;
  getter(Il2Cpp3, "attachedThreads", () => {
    if (Il2Cpp3.exports.threadGetAttachedThreads.isNull()) {
      const currentThreadHandle = Il2Cpp3.currentThread?.handle ?? raise("Current thread is not attached to IL2CPP");
      const pattern = currentThreadHandle.toMatchPattern();
      const threads = [];
      for (const range of Process.enumerateRanges("rw-")) {
        if (range.file == void 0) {
          const matches = Memory.scanSync(range.base, range.size, pattern);
          if (matches.length == 1) {
            while (true) {
              const handle = matches[0].address.sub(matches[0].size * threads.length).readPointer();
              if (handle.isNull() || !handle.readPointer().equals(currentThreadHandle.readPointer())) {
                break;
              }
              threads.unshift(new Il2Cpp3.Thread(handle));
            }
            break;
          }
        }
      }
      return threads;
    }
    return readNativeList(Il2Cpp3.exports.threadGetAttachedThreads).map((_) => new Il2Cpp3.Thread(_));
  });
  getter(Il2Cpp3, "currentThread", () => {
    return new Il2Cpp3.Thread(Il2Cpp3.exports.threadGetCurrent()).asNullable();
  });
  getter(Il2Cpp3, "mainThread", () => {
    return Il2Cpp3.attachedThreads[0];
  });
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  let Type = class Type extends NativeStruct {
    /** */
    static get Enum() {
      const _ = (_2, block = (_3) => _3) => block(Il2Cpp3.corlib.class(_2)).type.enumValue;
      const initial = {
        VOID: _("System.Void"),
        BOOLEAN: _("System.Boolean"),
        CHAR: _("System.Char"),
        BYTE: _("System.SByte"),
        UBYTE: _("System.Byte"),
        SHORT: _("System.Int16"),
        USHORT: _("System.UInt16"),
        INT: _("System.Int32"),
        UINT: _("System.UInt32"),
        LONG: _("System.Int64"),
        ULONG: _("System.UInt64"),
        NINT: _("System.IntPtr"),
        NUINT: _("System.UIntPtr"),
        FLOAT: _("System.Single"),
        DOUBLE: _("System.Double"),
        POINTER: _("System.IntPtr", (_2) => _2.field("m_value")),
        VALUE_TYPE: _("System.Decimal"),
        OBJECT: _("System.Object"),
        STRING: _("System.String"),
        CLASS: _("System.Array"),
        ARRAY: _("System.Void", (_2) => _2.arrayClass),
        NARRAY: _("System.Void", (_2) => new Il2Cpp3.Class(Il2Cpp3.exports.classGetArrayClass(_2, 2))),
        GENERIC_INSTANCE: _("System.Int32", (_2) => _2.interfaces.find((_3) => _3.name.endsWith("`1")))
      };
      Reflect.defineProperty(this, "Enum", { value: initial });
      return addFlippedEntries({
        ...initial,
        VAR: _("System.Action`1", (_2) => _2.generics[0]),
        MVAR: _("System.Array", (_2) => _2.method("AsReadOnly", 1).generics[0])
      });
    }
    /** Gets the class of this type. */
    get class() {
      return new Il2Cpp3.Class(Il2Cpp3.exports.typeGetClass(this));
    }
    /** */
    get fridaAlias() {
      function getValueTypeFields(type) {
        const instanceFields = type.class.fields.filter((_) => !_.isStatic);
        return instanceFields.length == 0 ? ["char"] : instanceFields.map((_) => _.type.fridaAlias);
      }
      if (this.isByReference) {
        return "pointer";
      }
      switch (this.enumValue) {
        case Il2Cpp3.Type.Enum.VOID:
          return "void";
        case Il2Cpp3.Type.Enum.BOOLEAN:
          return "bool";
        case Il2Cpp3.Type.Enum.CHAR:
          return "uchar";
        case Il2Cpp3.Type.Enum.BYTE:
          return "int8";
        case Il2Cpp3.Type.Enum.UBYTE:
          return "uint8";
        case Il2Cpp3.Type.Enum.SHORT:
          return "int16";
        case Il2Cpp3.Type.Enum.USHORT:
          return "uint16";
        case Il2Cpp3.Type.Enum.INT:
          return "int32";
        case Il2Cpp3.Type.Enum.UINT:
          return "uint32";
        case Il2Cpp3.Type.Enum.LONG:
          return "int64";
        case Il2Cpp3.Type.Enum.ULONG:
          return "uint64";
        case Il2Cpp3.Type.Enum.FLOAT:
          return "float";
        case Il2Cpp3.Type.Enum.DOUBLE:
          return "double";
        case Il2Cpp3.Type.Enum.NINT:
        case Il2Cpp3.Type.Enum.NUINT:
        case Il2Cpp3.Type.Enum.POINTER:
        case Il2Cpp3.Type.Enum.STRING:
        case Il2Cpp3.Type.Enum.ARRAY:
        case Il2Cpp3.Type.Enum.NARRAY:
          return "pointer";
        case Il2Cpp3.Type.Enum.VALUE_TYPE:
          return this.class.isEnum ? this.class.baseType.fridaAlias : getValueTypeFields(this);
        case Il2Cpp3.Type.Enum.CLASS:
        case Il2Cpp3.Type.Enum.OBJECT:
        case Il2Cpp3.Type.Enum.GENERIC_INSTANCE:
          return this.class.isStruct ? getValueTypeFields(this) : this.class.isEnum ? this.class.baseType.fridaAlias : "pointer";
        default:
          return "pointer";
      }
    }
    /** Determines whether this type is passed by reference. */
    get isByReference() {
      return this.name.endsWith("&");
    }
    /** Determines whether this type is primitive. */
    get isPrimitive() {
      switch (this.enumValue) {
        case Il2Cpp3.Type.Enum.BOOLEAN:
        case Il2Cpp3.Type.Enum.CHAR:
        case Il2Cpp3.Type.Enum.BYTE:
        case Il2Cpp3.Type.Enum.UBYTE:
        case Il2Cpp3.Type.Enum.SHORT:
        case Il2Cpp3.Type.Enum.USHORT:
        case Il2Cpp3.Type.Enum.INT:
        case Il2Cpp3.Type.Enum.UINT:
        case Il2Cpp3.Type.Enum.LONG:
        case Il2Cpp3.Type.Enum.ULONG:
        case Il2Cpp3.Type.Enum.FLOAT:
        case Il2Cpp3.Type.Enum.DOUBLE:
        case Il2Cpp3.Type.Enum.NINT:
        case Il2Cpp3.Type.Enum.NUINT:
          return true;
        default:
          return false;
      }
    }
    /** Gets the name of this type. */
    get name() {
      const handle = Il2Cpp3.exports.typeGetName(this);
      try {
        return handle.readUtf8String();
      } finally {
        Il2Cpp3.free(handle);
      }
    }
    /** Gets the encompassing object of the current type. */
    get object() {
      return new Il2Cpp3.Object(Il2Cpp3.exports.typeGetObject(this));
    }
    /** Gets the {@link Il2Cpp.Type.Enum} value of the current type. */
    get enumValue() {
      return Il2Cpp3.exports.typeGetTypeEnum(this);
    }
    is(other) {
      if (Il2Cpp3.exports.typeEquals.isNull()) {
        return this.object.method("Equals").invoke(other.object);
      }
      return !!Il2Cpp3.exports.typeEquals(this, other);
    }
    /** */
    toString() {
      return this.name;
    }
  };
  __decorate([
    lazy
  ], Type.prototype, "class", null);
  __decorate([
    lazy
  ], Type.prototype, "fridaAlias", null);
  __decorate([
    lazy
  ], Type.prototype, "isByReference", null);
  __decorate([
    lazy
  ], Type.prototype, "isPrimitive", null);
  __decorate([
    lazy
  ], Type.prototype, "name", null);
  __decorate([
    lazy
  ], Type.prototype, "object", null);
  __decorate([
    lazy
  ], Type.prototype, "enumValue", null);
  __decorate([
    lazy
  ], Type, "Enum", null);
  Type = __decorate([
    recycle
  ], Type);
  Il2Cpp3.Type = Type;
})(Il2Cpp2 || (Il2Cpp2 = {}));
var Il2Cpp2;
(function(Il2Cpp3) {
  class ValueType extends NativeStruct {
    type;
    constructor(handle, type) {
      super(handle);
      this.type = type;
    }
    /** Boxes the current value type in a object. */
    box() {
      return new Il2Cpp3.Object(Il2Cpp3.exports.valueTypeBox(this.type.class, this));
    }
    /** Gets the non-static field with the given name of the current class hierarchy. */
    field(name2) {
      return this.tryField(name2) ?? raise(`couldn't find non-static field ${name2} in hierarchy of class ${this.type.name}`);
    }
    /** Gets the non-static method with the given name (and optionally parameter count) of the current class hierarchy. */
    method(name2, parameterCount = -1) {
      return this.tryMethod(name2, parameterCount) ?? raise(`couldn't find non-static method ${name2} in hierarchy of class ${this.type.name}`);
    }
    /** Gets the non-static field with the given name of the current class hierarchy, if it exists. */
    tryField(name2) {
      const field = this.type.class.tryField(name2);
      if (field?.isStatic) {
        for (const klass of this.type.class.hierarchy()) {
          for (const field2 of klass.fields) {
            if (field2.name == name2 && !field2.isStatic) {
              return field2.bind(this);
            }
          }
        }
        return void 0;
      }
      return field?.bind(this);
    }
    /** Gets the non-static method with the given name (and optionally parameter count) of the current class hierarchy, if it exists. */
    tryMethod(name2, parameterCount = -1) {
      const method = this.type.class.tryMethod(name2, parameterCount);
      if (method?.isStatic) {
        for (const klass of this.type.class.hierarchy()) {
          for (const method2 of klass.methods) {
            if (method2.name == name2 && !method2.isStatic && (parameterCount < 0 || method2.parameterCount == parameterCount)) {
              return method2.bind(this);
            }
          }
        }
        return void 0;
      }
      return method?.bind(this);
    }
    /** */
    toString() {
      const ToString = this.method("ToString", 0);
      return this.isNull() ? "null" : (
        // If ToString is defined within a value type class, we can
        // avoid a boxing operation.
        ToString.class.isValueType ? ToString.invoke().content ?? "null" : this.box().toString() ?? "null"
      );
    }
  }
  Il2Cpp3.ValueType = ValueType;
})(Il2Cpp2 || (Il2Cpp2 = {}));
globalThis.Il2Cpp = Il2Cpp2;

// color_names.ts
var Theme;
(function(Theme5) {
  Theme5[Theme5["NoName"] = 0] = "NoName";
  Theme5[Theme5["Pastel"] = 1] = "Pastel";
  Theme5[Theme5["NorthernLights"] = 2] = "NorthernLights";
  Theme5[Theme5["Valentines"] = 3] = "Valentines";
  Theme5[Theme5["Size"] = 4] = "Size";
})(Theme || (Theme = {}));
var NoName = [
  `[fff5c3]\u0360[f6e7c1]\u03B1[eddabe]\u03C1[e4ccbc]\u027E[dbbfb9]\u0269[d2b1b7]c[caa4b4]\u0269[c196b2]t[b888af]\u10E7[af7bad] [a66daa]\xA7[9d60a8]\xB6[9452a5]\uA9C2 `,
  `[ca26ff]\u0360[ce37f8]\u03B1[d348f2]\u03C1[d759eb]\u027E[dc6ae5]\u0269[e07bde]c[e58dd8]\u0269[e99ed1]t[edafca]\u10E7[f2c0c4] [f6d1bd]\xA7[fbe2b7]\xB6[fff3b0]\uA9C2 `,
  `[ffc703]\u0360[ffbc03]\u03B1[ffb103]\u03C1[ffa602]\u027E[ff9b02]\u0269[ff9002]c[ff8502]\u0269[ff7901]t[ff6e01]\u10E7[ff6301] [ff5801]\xA7[ff4d00]\xB6[ff4200]\uA9C2 `,
  `[ff0059]\u0360[ff0652]\u03B1[ff0b4a]\u03C1[ff1143]\u027E[ff163b]\u0269[ff1c34]c[ff212d]\u0269[ff2725]t[ff2c1e]\u10E7[ff3216] [ff370f]\xA7[ff3d07]\xB6[ff4200]\uA9C2 `,
  `[ffd4dd]\u0360[f9d1df]\u03B1[f4cee1]\u03C1[eecbe4]\u027E[e8c7e6]\u0269[e3c4e8]c[ddc1ea]\u0269[d7beec]t[d2bbee]\u10E7[ccb8f1] [c6b4f3]\xA7[c1b1f5]\xB6[bbaef7]\uA9C2 `,
  `[6788f0]\u0360[728ced]\u03B1[7d90eb]\u03C1[8894e8]\u027E[9397e5]\u0269[9e9be3]c[a99fe0]\u0269[b4a3dd]t[bfa7db]\u10E7[caabd8] [d5aed5]\xA7[e0b2d3]\xB6[ebb6d0]\uA9C2 `,
  `[ec5995]\u0360[ed6096]\u03B1[ed6698]\u03C1[ee6d99]\u027E[ee749b]\u0269[ef7a9c]c[ef819e]\u0269[f0889f]t[f08ea0]\u10E7[f195a2] [f19ca3]\xA7[f2a2a5]\xB6[f2a9a6]\uA9C2 `,
  `[87ef9d]\u0360[8ce994]\u03B1[92e48a]\u03C1[97de81]\u027E[9dd878]\u0269[a2d36e]c[a8cd65]\u0269[adc75c]t[b2c252]\u10E7[b8bc49] [bdb640]\xA7[c3b136]\xB6[c8ab2d]\uA9C2 `,
  `[ff5a10]\u0360[ff6119]\u03B1[ff6723]\u03C1[ff6e2c]\u027E[ff7435]\u0269[ff7b3e]c[ff8148]\u0269[fe8851]t[fe8e5a]\u10E7[fe9563] [fe9b6d]\xA7[fea276]\xB6[fea87f]\uA9C2 `,
  `[14114a]\u0360[121951]\u03B1[112257]\u03C1[0f2a5e]\u027E[0e3264]\u0269[0c3a6b]c[0b4372]\u0269[094b78]t[07537f]\u10E7[065b85] [04648c]\xA7[036c92]\xB6[017499]\uA9C2 `,
  `[2ac7da]\u0360[2ec2dc]\u03B1[33bdde]\u03C1[37b8df]\u027E[3bb3e1]\u0269[40aee3]c[44a9e5]\u0269[48a3e6]t[4d9ee8]\u10E7[5199ea] [5594ec]\xA7[5a8fed]\xB6[5e8aef]\uA9C2 `,
  `[d0f6e3]\u0360[c7ede4]\u03B1[bde4e5]\u03C1[b4dbe6]\u027E[aad2e7]\u0269[a1c9e8]c[97c0e9]\u0269[8eb7ea]t[84aeeb]\u10E7[7ba5ec] [719ced]\xA7[6893ee]\xB6[5e8aef]\uA9C2 `,
  `[d2fffc]\u0360[aff3fd]\u03B1[8ce6fd]\u03C1[69dafe]\u027E[46cdfe]\u0269[23c1ff]c[00b4ff]\u0269[00c1d4]t[00cdaa]\u10E7[00da80] [00e655]\xA7[00f32b]\xB6[00ff00]\uA9C2 `,
  `[ecb315]\u0360[e99f24]\u03B1[e78b33]\u03C1[e47742]\u027E[e16351]\u0269[df4f60]c[dc3b6f]\u0269[e14d64]t[e65f5a]\u10E7[eb714f] [f08244]\xA7[f5943a]\xB6[faa62f]\uA9C2 `,
  `[fbe240]\u0360[e9e44d]\u03B1[d7e75b]\u03C1[c5e968]\u027E[b3eb75]\u0269[a1ee83]c[8ff090]\u0269[7af2a0]t[64f4b0]\u10E7[4ff6c0] [3af8cf]\xA7[24fadf]\xB6[0ffcef]\uA9C2 `,
  `[f8599e]\u0360[e653a5]\u03B1[d34dad]\u03C1[c147b4]\u027E[ae41bb]\u0269[9c3bc3]c[8935ca]\u0269[7c38bf]t[6f3ab4]\u10E7[633da9] [563f9d]\xA7[494292]\xB6[3c4487]\uA9C2 `,
  `[dabbee]\u0360[e0c6ea]\u03B1[e5d0e7]\u03C1[ebdbe3]\u027E[f1e5df]\u0269[f6f0dc]c[fcfad8]\u0269[f3f8dd]t[e9f5e2]\u10E7[e0f3e8] [d6f0ed]\xA7[cdeef2]\xB6[c3ebf7]\uA9C2 `,
  `[ffe48a]\u0360[f8da90]\u03B1[f2d095]\u03C1[ebc69b]\u027E[e4bca1]\u0269[deb2a6]c[d7a8ac]\u0269[cfa2af]t[c89cb2]\u10E7[c096b5] [b890b7]\xA7[b18aba]\xB6[a984bd]\uA9C2 `,
  `[f5f5e0]\u0360[c5c6ce]\u03B1[9696bd]\u03C1[6667ab]\u027E[6d569c]\u0269[74448d]c[7b337e]\u0269[68266d]t[551a5c]\u10E7[420d4b] [370b44]\xA7[2c083c]\xB6[210635]\uA9C2 `
];
var PastelName = [
  "[fffb77]\u2727[fff576]\u02DA[ffe873]\u0F18[ffe271]\u22C6[ffdc70]\uFF61[ffd66e]\u02DA[ffc96c]\u019B[ffc36a]\u03C1[ffbd69]\u027E[ffb667]\u0269[ffb066]c[ffa763]\u0269[ff9d61]t[ff945e]\u10E7[ff8259]\u02DA[ff7857]\uFF61[ff6f54]\u22C6[ff5d4f]\u0F18[ff534d]\u02DA[ff4a4a]\u2727",
  "[c6a2d5]\u2727[b9a9d4]\u02DA[9fb7d3]\u0F18[93bdd2]\u22C6[86c4d2]\uFF61[79cbd1]\u02DA[7ecdbd]\u019B[81ceb3]\u03C1[83ceaa]\u027E[86cfa0]\u0269[88d096]c[99c597]\u0269[aaba98]t[bbb098]\u10E7[dd9a9a]\u02DA[dd929b]\uFF61[dd899c]\u22C6[dc789d]\u0F18[dc709e]\u02DA[dc679f]\u2727",
  "[f48e8e]\u2727[f3928d]\u02DA[f19a8a]\u0F18[f19f88]\u22C6[f0a387]\uFF61[efa785]\u02DA[edaf82]\u019B[ecb381]\u03C1[ecb87f]\u027E[ebbc7e]\u0269[eac07c]c[e4c381]\u0269[dec786]t[d8ca8a]\u10E7[ccd194]\u02DA[c5d499]\uFF61[bfd89e]\u22C6[b3dea7]\u0F18[ade2ac]\u02DA[a7e5b1]\u2727",
  "[fda3b4]\u2727[feacac]\u02DA[ffbd9b]\u0F18[ffc693]\u22C6[ffd48e]\uFF61[ffe389]\u02DA[ffff7f]\u019B[e7ff87]\u03C1[d0ff90]\u027E[b8ff98]\u0269[a0ffa0]c[a2fec0]\u0269[a4fddf]t[a6fcff]\u10E7[a7ddff]\u02DA[a8ceff]\uFF61[a8beff]\u22C6[ccbeff]\u0F18[ddbeff]\u02DA[efbeff]\u2727",
  "[abffa6]\u2727[a5feb1]\u02DA[9afdc8]\u0F18[95fcd4]\u22C6[8ffbdf]\uFF61[8ff2e7]\u02DA[8edff6]\u019B[8dd5fd]\u03C1[8fcefd]\u027E[91c7fe]\u0269[93bffe]c[95b8ff]\u0269[97b1ff]t[a4a5fd]\u10E7[bf8efa]\u02DA[cc82f8]\uFF61[d588f7]\u22C6[e895f4]\u0F18[f29cf2]\u02DA[fba2f1]\u2727",
  "[87bdf9]\u2727[8fc3ec]\u02DA[9fced2]\u0F18[a7d3c6]\u22C6[afd9b9]\uFF61[b7deac]\u02DA[c7e992]\u019B[cfef85]\u03C1[d7f479]\u027E[dffa6c]\u0269[e7ff5f]c[e4f66c]\u0269[e1ec78]t[dee385]\u10E7[d8d19e]\u02DA[d4c7ab]\uFF61[d1beb7]\u22C6[cbacd1]\u0F18[c8a2dd]\u02DA[c599ea]\u2727",
  "[a6fcff]\u2727[a6fcff]\u02DA[a6fcff]\u0F18[a6fcff]\u22C6[a6fcff]\uFF61[a6fcff]\u02DA[a6fcff]\u019B[a6f3ff]\u03C1[a7eaff]\u027E[a7e1ff]\u0269[a7d9ff]c[a7d0ff]\u0269[a8c7ff]t[a8beff]\u10E7[a8beff]\u02DA[a8beff]\uFF61[a8beff]\u22C6[a8beff]\u0F18[a8beff]\u02DA[a8beff]\u2727",
  "[abffa6]\u2727[a9ffab]\u02DA[a4feb4]\u0F18[a2feb9]\u22C6[9ffdbe]\uFF61[9dfdc3]\u02DA[98fccc]\u019B[96fcd1]\u03C1[94fcd6]\u027E[91fbda]\u0269[8ffbdf]c[8ff8e2]\u0269[8ff4e4]t[8ef1e7]\u10E7[8eeaed]\u02DA[8ee6ef]\uFF61[8ee3f2]\u22C6[8ddcf8]\u0F18[8dd8fa]\u02DA[8dd5fd]\u2727",
  "[eeabd5]\u2727[eaacd6]\u02DA[e2add7]\u0F18[deadd8]\u22C6[daaed9]\uFF61[d6aeda]\u02DA[ceafdb]\u019B[c5b5de]\u03C1[bcbae1]\u027E[b3c0e4]\u0269[aac5e7]c[a1cbea]\u0269[98d0ed]t[8fd6f0]\u10E7[8edef2]\u02DA[8de2f3]\uFF61[8de7f4]\u22C6[8beff6]\u0F18[8bf3f7]\u02DA[8af7f8]\u2727",
  "[b0ffff]\u2727[b3f2ff]\u02DA[b9d9ff]\u0F18[bcccff]\u22C6[bfbfff]\uFF61[bbcff1]\u02DA[b4efd4]\u019B[b0ffc5]\u03C1[b0ffd1]\u027E[b0ffdc]\u0269[b0ffe8]c[b0fff3]\u0269[b0ffff]t[b4efff]\u10E7[bbcfff]\u02DA[bfbfff]\uFF61[bcccf3]\u22C6[b6e5dc]\u0F18[b3f2d1]\u02DA[b0ffc5]\u2727",
  "[f89cc9]\u2727[f99ecb]\u02DA[fba2ce]\u0F18[fda4d0]\u22C6[fea6d1]\uFF61[ffa8d3]\u02DA[ffb3d8]\u019B[ffb8db]\u03C1[ffbdde]\u027E[ffc3e0]\u0269[ffc8e3]c[ffcde5]\u0269[ffd1e8]t[ffd6ea]\u10E7[ffdfef]\u02DA[fed1e2]\uFF61[fdc3d4]\u22C6[faa8b9]\u0F18[f99aac]\u02DA[f88c9e]\u2727"
];
var NorthernLightsName = [
  "[d666cd]\u2727[c55fc4]*[b458bc]\u0A48[a351b3]\u019B[924aab]\u03C1[864ea4]\u027E[826aa0]\u0269[7f859c]c[7ca097]\u0269[78bc93]t[78c589]\u10E7[7dc46f]\u0CC3[7fc362]\u0F04[81c355]\u2729",
  "[1d1640]\u2727[261b4d]*[2f205b]\u0A48[382568]\u019B[342672]\u03C1[232378]\u027E[11207d]\u0269[001d83]c[104082]\u0269[216381]t[318680]\u10E7[6eb49c]\u0CC3[91c7b0]\u0F04[b4dac3]\u2729",
  "[000000]\u2727[12040a]*[230914]\u0A48[350d1e]\u019B[371525]\u03C1[292128]\u027E[1c2d2c]\u0269[0e392f]c[2b3a3a]\u0269[483b45]t[653c50]\u10E7[6e645c]\u0CC3[6a7e61]\u0F04[669966]\u2729",
  "[b5b9dc]\u2727[81b7cc]*[4eb5bc]\u0A48[1ab3ac]\u019B[10aca9]\u03C1[30a0b3]\u027E[5094bc]\u0269[7088c6]c[507aab]\u0269[316d91]t[115f76]\u10E7[2c7468]\u0CC3[498667]\u0F04[669966]\u2729",
  "[b5b9dc]\u2727[81b7cc]*[4eb5bc]\u0A48[1ab3ac]\u019B[10aca9]\u03C1[30a0b3]\u027E[5094bc]\u0269[7088c6]c[507aab]\u0269[316d91]t[115f76]\u10E7[124b6a]\u0CC3[1d436b]\u0F04[283a6c]\u2729",
  "[01213a]\u2727[012a32]*[01332b]\u0A48[013c23]\u019B[014527]\u03C1[014d36]\u027E[005546]\u0269[005d55]c[02746d]\u0269[058c84]t[07a39c]\u10E7[40ca63]\u0CC3[65db35]\u0F04[8aed07]\u2729"
];
var ValentinesName = [
  "[f48fb1]\u2661[f387ab]\u0B68[f37ea5]\u0B67 [f16d9a]\u019B[f06594]\u03C1[e8588b]\u027E[db4a80]\u0269[cf3b75]c[c22c69]\u0269[b51e5e]t[ab1457]\u10E7 [9d1154]\u0A9C[961052]\u2040[8f0f51]\u27B4",
  "[d52a3e]\u02DA[dc4d59]\u029A[e37075]\u0F80[ea9490]\u0F72[f1b7ab]\u2661[f8dac7]\u019B[fffde2]\u03C1[ffe8da]\u027E[ffd4d3]\u0269[ffbfcb]c[ffaac3]\u0269[ff96bc]t[ff81b4]\u10E7[ff6f9a]\u2764[ff4965]\u025E[ff374b]\u02DA[ff2530]\u0F80[ff1216]\u0F72",
  "[dc4d59]\u0F18[ea9490]\u0CC0[f1b7ab]\u22C6[f8dac7]\uFF61 [fffde2]\u019B[ffe8da]\u03C1[ffd4d3]\u027E[ffbfcb]\u0269[ffaac3]c[ff96bc]\u0269[ff81b4]t[ff6f9a]\u10E7 [ff4965]\u0CC0[ff374b]\u22C6[ff2530]\uFF61[ff1216]\u02DA",
  "[dc0437]\uA9C1[e52158]\u0F18[e93068]\u2661[ee3e79]\u019B[f24d89]\u03C1[ec437e]\u027E[e73873]\u0269[e12e67]c[dc235c]\u0269[d61951]t[ca1a4b]\u10E7[bf1b45]\u0A9C[b31b40]\u2040[a81c3a]\u27B4[9c1d34]\uA9C2",
  "[bb6872]\u0F18[a26364]\u27B3[95615d]\u2661[956760]\u019B[ab7f79]\u03C1[c29791]\u027E[d8afa9]\u0269[efc7c2]c[f7d3ce]\u0269[f9d8d4]t[fbddd9]\u10E7[fde3df]\u2040[ffe8e5]\u27B7"
];
var NoTail = [""];
var PastelTail = [
  "[ff8259]\u02DA[ff7857]\uFF61[ff6f54]\u22C6[ff5d4f]\u0F18[ff534d]\u02DA[ff4a4a]\u2727",
  "[dd9a9a]\u02DA[dd929b]\uFF61[dd899c]\u22C6[dc789d]\u0F18[dc709e]\u02DA[dc679f]\u2727",
  "[ccd194]\u02DA[c5d499]\uFF61[bfd89e]\u22C6[b3dea7]\u0F18[ade2ac]\u02DA[a7e5b1]\u2727",
  "[a7ddff]\u02DA[a8ceff]\uFF61[a8beff]\u22C6[ccbeff]\u0F18[ddbeff]\u02DA[efbeff]\u2727",
  "[bf8efa]\u02DA[cc82f8]\uFF61[d588f7]\u22C6[e895f4]\u0F18[f29cf2]\u02DA[fba2f1]\u2727",
  "[87bdf9]\u2727[8fc3ec]\u02DA[9fced2]\u0F18[a7d3c6]\u22C6[afd9b9]\uFF61[b7deac]\u02DA",
  "[a6fcff]\u2727[a6fcff]\u02DA[a6fcff]\u0F18[a6fcff]\u22C6[a6fcff]\uFF61[a6fcff]\u02DA",
  "[abffa6]\u2727[a9ffab]\u02DA[a4feb4]\u0F18[a2feb9]\u22C6[9ffdbe]\uFF61[9dfdc3]\u02DA",
  "[eeabd5]\u2727[eaacd6]\u02DA[e2add7]\u0F18[deadd8]\u22C6[daaed9]\uFF61[d6aeda]\u02DA",
  "[bbcfff]\u02DA[bfbfff]\uFF61[bcccf3]\u22C6[b6e5dc]\u0F18[b3f2d1]\u02DA[b0ffc5]\u2727",
  "[ffdfef]\u02DA[fed1e2]\uFF61[fdc3d4]\u22C6[faa8b9]\u0F18[f99aac]\u02DA[f88c9e]\u2727"
];
var NorthernLightsTail = [
  "[d666cd]\u2727[c55fc4]*[b458bc]\u0A48[a351b3]",
  "[7dc46f]\u0CC3[7fc362]\u0F04[81c355]\u2729",
  "[6eb49c]\u0CC3[91c7b0]\u0F04[b4dac3]\u2729",
  "[1d1640]\u2727[261b4d]*[2f205b]\u0A48[382568]",
  "[6e645c]\u0CC3[6a7e61]\u0F04[669966]\u2729",
  "[b5b9dc]\u2727[81b7cc]*[4eb5bc]\u0A48",
  "[124b6a]\u0CC3[1d436b]\u0F04[283a6c]\u2729",
  "[01213a]\u2727[012a32]*[01332b]\u0A48",
  "[40ca63]\u0CC3[65db35]\u0F04[8aed07]\u2729"
];
var ValentinesTail = [
  "[9d1154]\u0A9C[961052]\u2040[8f0f51]\u27B4",
  "[d52a3e]\u02DA[dc4d59]\u029A[e37075]\u0F80[ea9490]\u0F72[f1b7ab]\u2661",
  "[ff4965]\u0CC0[ff374b]\u22C6[ff2530]\uFF61[ff1216]\u02DA",
  "[bf1b45]\u0A9C[b31b40]\u2040[a81c3a]\u27B4[9c1d34]\uA9C2",
  "[dc0437]\u2717[f24d89]\u2661[d61951]\u2717[9c1d34]\u2661  ",
  "[bb6872]\u0F18[a26364]\u27B3[95615d]\u2661"
];
var currentTheme = Theme.NoName;
var Names = [
  NoName,
  PastelName,
  NorthernLightsName,
  ValentinesName
];
var Tails = [
  NoTail,
  PastelTail,
  NorthernLightsTail,
  ValentinesTail
];
function setTheme(theme) {
  currentTheme = theme;
}
function name() {
  const themedName = Names[currentTheme];
  if (themedName) {
    const name2 = themedName[randomIntGenerator(0, themedName?.length - 2)]?.trim();
    if (typeof name2 === "string") {
      return Il2Cpp.string(name2);
    }
  }
  return Il2Cpp.string("");
}
function tail() {
  const themedTail = Tails[currentTheme];
  if (themedTail && currentTheme !== Theme.NoName) {
    const tail2 = themedTail[randomIntGenerator(0, themedTail?.length - 2)]?.trim();
    if (typeof tail2 === "string") {
      return Il2Cpp.string(tail2);
    }
  }
  return Il2Cpp.string("");
}

// color_grade_animate.ts
var currentGrade = "";
var Theme2;
(function(Theme5) {
  Theme5[Theme5["None"] = 0] = "None";
  Theme5[Theme5["Pastel"] = 1] = "Pastel";
  Theme5[Theme5["NewYear"] = 2] = "NewYear";
  Theme5[Theme5["WolfEyes"] = 3] = "WolfEyes";
  Theme5[Theme5["JellyFish"] = 4] = "JellyFish";
  Theme5[Theme5["NorthernLights"] = 5] = "NorthernLights";
  Theme5[Theme5["Valentines"] = 6] = "Valentines";
  Theme5[Theme5["Size"] = 7] = "Size";
})(Theme2 || (Theme2 = {}));
var NoGrade = "";
var PastelGrade = "[fda3b4]Lv[fda9af]Lv[feafa9]Lv[feb5a4]Lv[feba9e]Lv[ffc099]Lv[ffc693]Lv[ffce90]Lv[ffd68d]Lv[ffde8a]Lv[ffe788]Lv[ffef85]Lv[fff782]Lv[ffff7f]Lv[efff85]Lv[dfff8a]Lv[cfff90]Lv[c0ff95]Lv[b0ff9b]Lv[a0ffa0]Lv[a1ffb0]Lv[a2fec0]Lv[a3fed0]Lv[a4fddf]Lv[a5fdef]Lv[a6fcff]Lv[a6f2ff]Lv[a7e7ff]Lv[a7ddff]Lv[a7d3ff]Lv[a8c8ff]Lv[a8beff]Lv[b2beff]Lv[bcbeff]Lv[c6beff]Lv[d1beff]Lv[dbbeff]Lv[e5beff]Lv[efbeff]Lv[f1baf3]Lv[f4b5e6]Lv[f6b1da]Lv[f8accd]Lv[fba8c1]Lv[fda3b4]Lv";
var NewYearGrade = [
  // Line 1
  "[09a9e7]Lv[0ea4e3]Lv[139edf]Lv[1899da]Lv[1e94d6]Lv[238ed2]Lv[2889ce]Lv[2d83c9]Lv[327ec5]Lv[3779c0]Lv[3b73bb]Lv[406eb7]Lv[4568b2]Lv[4963ad]Lv[4e5da8]Lv[5358a4]Lv[57529f]Lv[5c4d9a]Lv[624c9a]Lv[684b9a]Lv[6e499a]Lv[75489a]Lv[7b479a]Lv[81469a]Lv[87449a]Lv[8d439a]Lv[9046a0]Lv[9348a6]Lv[964bac]Lv[994db2]Lv[9c50b8]Lv[9f52be]Lv[a255c4]Lv[a557ca]Lv[9a51cd]Lv[904bd0]Lv[8545d2]Lv[7b3fd5]Lv[7039d8]Lv[6633db]Lv[5b2ddd]Lv[5127e0]Lv[4621e3]Lv[4a2bdd]Lv[4e36d8]Lv[5240d2]Lv[564acd]Lv[5a54c7]Lv[5e5fc1]Lv[6269bc]Lv[6673b6]Lv[637ebb]Lv[608ac1]Lv[5d95c6]Lv[5aa0cc]Lv[56abd1]Lv[53b7d6]Lv[50c2dc]Lv[4dcde1]Lv[4ac4de]Lv[47bbdb]Lv[44b3d8]Lv[41aad5]Lv[3ea1d1]Lv[3b98ce]Lv[3890cb]Lv[3587c8]Lv[327ec5]Lv[2d83c9]Lv[2889ce]Lv[238ed2]Lv[1e94d6]Lv[1899da]Lv[139edf]Lv[0ea4e3]Lv[09a9e7]Lv",
  "[7a7c7b]Lv[767f85]Lv[71838f]Lv[6d8699]Lv[688aa3]Lv[648dad]Lv[5f90b7]Lv[5b94c1]Lv[5697cb]Lv[5795cc]Lv[5892cd]Lv[5a90cd]Lv[5b8ece]Lv[5c8bcf]Lv[5d89d0]Lv[5f87d0]Lv[6084d1]Lv[6182d2]Lv[627fd2]Lv[647cd2]Lv[6579d2]Lv[6676d2]Lv[6773d2]Lv[6970d2]Lv[6a6dd2]Lv[6b6ad2]Lv[6b67d2]Lv[6b64d2]Lv[6a60d1]Lv[6a5dd1]Lv[6a5ad1]Lv[6a57d1]Lv[6953d0]Lv[6950d0]Lv[6b4ecf]Lv[6c4cce]Lv[6e4ace]Lv[6f48cd]Lv[7147cc]Lv[7245cb]Lv[7443cb]Lv[7541ca]Lv[773fc9]Lv[7c41cc]Lv[8144ce]Lv[8646d1]Lv[8b49d3]Lv[8f4bd6]Lv[944dd8]Lv[9950db]Lv[9e52dd]Lv[a454de]Lv[aa57de]Lv[b059df]Lv[b65bdf]Lv[bc5de0]Lv[c260e0]Lv[c862e1]Lv[ce64e1]Lv[c965dc]Lv[c365d6]Lv[be66d1]Lv[b867cb]Lv[b367c6]Lv[ad68c0]Lv[a869bb]Lv[a269b5]Lv[9d6ab0]Lv[996ca9]Lv[946fa3]Lv[90719c]Lv[8c7396]Lv[87758f]Lv[837888]Lv[7e7a82]Lv[7a7c7b]Lv",
  "[7a7c7b]Lv[767f85]Lv[71838f]Lv[6d8699]Lv[688aa3]Lv[648dad]Lv[5f90b7]Lv[5b94c1]Lv[5697cb]Lv[5795cc]Lv[5892cd]Lv[5a90cd]Lv[5b8ece]Lv[5c8bcf]Lv[5d89d0]Lv[5f87d0]Lv[6084d1]Lv[6182d2]Lv[627fd2]Lv[647cd2]Lv[6579d2]Lv[6676d2]Lv[6773d2]Lv[6970d2]Lv[6a6dd2]Lv[6b6ad2]Lv[6b67d2]Lv[6b64d2]Lv[6a60d1]Lv[6a5dd1]Lv[6a5ad1]Lv[6a57d1]Lv[6953d0]Lv[6950d0]Lv[6b4ecf]Lv[6c4cce]Lv[6e4ace]Lv[6f48cd]Lv[7147cc]Lv[7245cb]Lv[7443cb]Lv[7541ca]Lv[773fc9]Lv[7c41cc]Lv[8144ce]Lv[8646d1]Lv[8b49d3]Lv[8f4bd6]Lv[944dd8]Lv[9950db]Lv[9e52dd]Lv[a454de]Lv[aa57de]Lv[b059df]Lv[b65bdf]Lv[bc5de0]Lv[c260e0]Lv[c862e1]Lv[ce64e1]Lv[c965dc]Lv[c365d6]Lv[be66d1]Lv[b867cb]Lv[b367c6]Lv[ad68c0]Lv[a869bb]Lv[a269b5]Lv[9d6ab0]Lv[996ca9]Lv[946fa3]Lv[90719c]Lv[8c7396]Lv[87758f]Lv[837888]Lv[7e7a82]Lv[7a7c7b]Lv",
  "[09a9e7]Lv[0ea4e3]Lv[139edf]Lv[1899da]Lv[1e94d6]Lv[238ed2]Lv[2889ce]Lv[2d83c9]Lv[327ec5]Lv[3779c0]Lv[3b73bb]Lv[406eb7]Lv[4568b2]Lv[4963ad]Lv[4e5da8]Lv[5358a4]Lv[57529f]Lv[5c4d9a]Lv[624c9a]Lv[684b9a]Lv[6e499a]Lv[75489a]Lv[7b479a]Lv[81469a]Lv[87449a]Lv[8d439a]Lv[9046a0]Lv[9348a6]Lv[964bac]Lv[994db2]Lv[9c50b8]Lv[9f52be]Lv[a255c4]Lv[a557ca]Lv[9a51cd]Lv[904bd0]Lv[8545d2]Lv[7b3fd5]Lv[7039d8]Lv[6633db]Lv[5b2ddd]Lv[5127e0]Lv[4621e3]Lv[4a2bdd]Lv[4e36d8]Lv[5240d2]Lv[564acd]Lv[5a54c7]Lv[5e5fc1]Lv[6269bc]Lv[6673b6]Lv[637ebb]Lv[608ac1]Lv[5d95c6]Lv[5aa0cc]Lv[56abd1]Lv[53b7d6]Lv[50c2dc]Lv[4dcde1]Lv[4ac4de]Lv[47bbdb]Lv[44b3d8]Lv[41aad5]Lv[3ea1d1]Lv[3b98ce]Lv[3890cb]Lv[3587c8]Lv[327ec5]Lv[2d83c9]Lv[2889ce]Lv[238ed2]Lv[1e94d6]Lv[1899da]Lv[139edf]Lv[0ea4e3]Lv[09a9e7]Lv"
];
var WolfEyesGrade = {
  // your partially animated grade string
  base: ["[14151f]Lv[141623]Lv[12131c]Lv[141623]Lv[242638]Lv[141623]Lv[141623]Lv[242638]Lv[141623]Lv[141623]Lv[242638]Lv[141623]Lv[4e5765]Lv[667080]Lv[c0c3c4]Lv[e1e7e9]Lv[d4d4d4]Lv[e1e7e9]Lv[12131c]Lv[141623]Lv[141623]Lv[343642]Lv[121721]Lv[303343]Lv[141623]Lv[141623]Lv[141623]Lv[d4d4d4]Lv[e1e7e9]Lv[c0c3c4]Lv[d4d4d4]Lv[5c6675]Lv[5c6675]Lv[141623]Lv[242638]Lv[141623]Lv[141623]Lv[242638]Lv[141623]Lv[141623]Lv[242638]Lv[141623]Lv[141623]Lv[12131c]Lv[141623]Lv[141623]Lv[242638]Lv[141623]Lv[242638]Lv[141623]Lv[14151f]Lv[12131c]Lv[141623]Lv[ff0000]Lv[ff0000]Lv[ffeee0]Lv[12131c]Lv[141623]Lv[5c6675]Lv[667080]Lv[c0c3c4]Lv[d4d4d4]Lv[5c6675]Lv[141623]Lv[242638]Lv[36373f]Lv[303343]Lv[121721]Lv[36373f]Lv[343642]Lv[141623]Lv[242638]Lv[5c6675]Lv[c0c3c4]Lv[d4d4d4]Lv[667080]Lv[4e5765]Lv[141623]Lv[ffeee0]Lv[12131c]Lv[ff0000]Lv[ff0000]Lv[141623]Lv[12131c]Lv[141623]Lv[141623]Lv[141623]Lv[242638]Lv[141623]Lv[14151f]Lv[242638]Lv[141623]Lv[14151f]Lv[667080]Lv[d4d4d4]Lv[c0c3c4]Lv[141623]Lv[242638]Lv[ff0000]Lv[ff0000]Lv[12131c]Lv[12131c]Lv[ff0000]Lv[141623]Lv[4e5765]Lv[667080]Lv[5c6675]Lv[4e5765]Lv[14151f]Lv[141623]Lv[343642]Lv[303343]Lv[14151f]Lv[343642]Lv[36373f]Lv[141623]Lv[141623]Lv[4e5765]Lv[5c6675]Lv[5c6675]Lv[4e5765]Lv[141623]Lv[ff0000]Lv[12131c]Lv[12131c]Lv[ff0000]Lv[ff0000]Lv[14151f]Lv[141623]Lv[d4d4d4]Lv[c0c3c4]Lv[667080]Lv[141623]Lv[141623]Lv[242638]Lv[121721]Lv[14151f]Lv[303343]Lv[667080]Lv[eaebeb]Lv[d4d4d4]Lv[303343]Lv[141623]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[141623]Lv[141623]Lv[667080]Lv[4e5765]Lv[5c6675]Lv[12131c]Lv[303343]Lv[36373f]Lv[343642]Lv[121721]Lv[303343]Lv[343642]Lv[36373f]Lv[14151f]Lv[5c6675]Lv[667080]Lv[667080]Lv[141623]Lv[141623]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[141623]Lv[303343]Lv[c0c3c4]Lv[e1e7e9]Lv[667080]Lv[303343]Lv[12131c]Lv[121721]Lv"],
  replacements: [makeReplacementGradient(["#ff0000", "#ffaa00", "#ffff00", "#ff0000"], 1e3)],
  rCounter: 0,
  baseCounter: 0
};
var JellyFishGrade = {
  base: [
    // Frame 1.
    "[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[00ff00]Lv[141461]Lv[141461]Lv[141461]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[141461]Lv[141461]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[141461]Lv[141461]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[141461]Lv[141461]Lv[00ff00]Lv[141461]Lv[141461]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv",
    // Frame 2.
    "[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[00ff00]Lv[191a64]Lv[191a64]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[ff0000]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv",
    // Frame 3.
    "[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[00ff00]Lv[1e2067]Lv[1e2067]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[ff0000]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[49c0d4]Lv[adfbff]Lv[49c0d4]Lv[49c0d4]Lv[60cdee]Lv[60cdee]Lv[ff0000]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv",
    // Frame 4.
    "[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[00ff00]Lv[23266a]Lv[23266a]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[ff0000]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[49c0d4]Lv[adfbff]Lv[49c0d4]Lv[49c0d4]Lv[60cdee]Lv[60cdee]Lv[ff0000]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[323773]Lv[323773]Lv[323773]Lv[ff0000]Lv[49c0d4]Lv[49c0d4]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[84eaef]Lv[49c0d4]Lv[ff0000]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv",
    // Frame 5.
    "[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[ff0000]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[00ff00]Lv[282b6d]Lv[282b6d]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[49c0d4]Lv[adfbff]Lv[49c0d4]Lv[49c0d4]Lv[60cdee]Lv[60cdee]Lv[ff0000]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[323773]Lv[323773]Lv[323773]Lv[ff0000]Lv[49c0d4]Lv[49c0d4]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[84eaef]Lv[49c0d4]Lv[ff0000]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[00ff00]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[373d76]Lv[373d76]Lv[373d76]Lv[ff0000]Lv[49c0d4]Lv[49c0d4]Lv[84eaef]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[49c0d4]Lv[49c0d4]Lv[ff0000]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv",
    // Frame 6.
    "[2d3170]Lv[2d3170]Lv[2d3170]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[49c0d4]Lv[adfbff]Lv[49c0d4]Lv[49c0d4]Lv[60cdee]Lv[60cdee]Lv[ff0000]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[00ff00]Lv[2d3170]Lv[2d3170]Lv[323773]Lv[323773]Lv[323773]Lv[ff0000]Lv[49c0d4]Lv[49c0d4]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[84eaef]Lv[49c0d4]Lv[ff0000]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[373d76]Lv[373d76]Lv[373d76]Lv[ff0000]Lv[49c0d4]Lv[49c0d4]Lv[84eaef]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[49c0d4]Lv[49c0d4]Lv[ff0000]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[ff0000]Lv[60cdee]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[60cdee]Lv[ff0000]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv",
    // Frame 7.
    "[323773]Lv[323773]Lv[323773]Lv[ff0000]Lv[49c0d4]Lv[49c0d4]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[84eaef]Lv[49c0d4]Lv[ff0000]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[323773]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[323773]Lv[323773]Lv[00ff00]Lv[323773]Lv[323773]Lv[373d76]Lv[373d76]Lv[373d76]Lv[ff0000]Lv[49c0d4]Lv[49c0d4]Lv[84eaef]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[49c0d4]Lv[49c0d4]Lv[ff0000]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[ff0000]Lv[60cdee]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[60cdee]Lv[ff0000]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[41497c]Lv[41497c]Lv[41497c]Lv[ff0000]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[60cdee]Lv[ff0000]Lv[ff0000]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv",
    // Frame 8.
    "[373d76]Lv[373d76]Lv[373d76]Lv[ff0000]Lv[49c0d4]Lv[49c0d4]Lv[84eaef]Lv[33adba]Lv[33adba]Lv[33adba]Lv[33adba]Lv[49c0d4]Lv[49c0d4]Lv[ff0000]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[00ff00]Lv[373d76]Lv[373d76]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[ff0000]Lv[60cdee]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[60cdee]Lv[ff0000]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[41497c]Lv[41497c]Lv[41497c]Lv[ff0000]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[60cdee]Lv[ff0000]Lv[ff0000]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv",
    // Frame 9.
    "[3c4379]Lv[3c4379]Lv[3c4379]Lv[ff0000]Lv[60cdee]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[49c0d4]Lv[60cdee]Lv[ff0000]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[00ff00]Lv[3c4379]Lv[3c4379]Lv[41497c]Lv[41497c]Lv[41497c]Lv[ff0000]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[60cdee]Lv[ff0000]Lv[ff0000]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv",
    // Frame 10.
    "[41497c]Lv[41497c]Lv[41497c]Lv[ff0000]Lv[ff0000]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[60cdee]Lv[6fdfed]Lv[60cdee]Lv[ff0000]Lv[ff0000]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[00ff00]Lv[41497c]Lv[41497c]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[ff0000]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv",
    // Frame 11.
    "[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[464f7f]Lv[60cdee]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[00ff00]Lv[464f7f]Lv[464f7f]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[60cdee]Lv[546087]Lv[546087]Lv[60cdee]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[ff0000]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv",
    // Frame 12.
    "[4b5582]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[ff0000]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[00ff00]Lv[4b5582]Lv[4b5582]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[60cdee]Lv[546087]Lv[546087]Lv[60cdee]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[ff0000]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[00ff00]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[60cdee]Lv[59668a]Lv[59668a]Lv[59668a]Lv[60cdee]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv",
    // Frame 13.
    "[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[60cdee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[00ff00]Lv[4f5a84]Lv[4f5a84]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[60cdee]Lv[546087]Lv[546087]Lv[60cdee]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[ff0000]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[60cdee]Lv[59668a]Lv[59668a]Lv[59668a]Lv[60cdee]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[00ff00]Lv[5e6c8d]Lv[00ff00]Lv[5e6c8d]Lv[5e6c8d]Lv[00ff00]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[00ff00]Lv[5e6c8d]Lv[00ff00]Lv[5e6c8d]Lv[5e6c8d]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[5e6c8d]Lv[5e6c8d]Lv[00ff00]Lv[5e6c8d]Lv[5e6c8d]Lv",
    // Frame 14.
    "[546087]Lv[546087]Lv[546087]Lv[546087]Lv[60cdee]Lv[546087]Lv[546087]Lv[60cdee]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[ff0000]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[546087]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[546087]Lv[546087]Lv[00ff00]Lv[546087]Lv[546087]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[60cdee]Lv[59668a]Lv[59668a]Lv[59668a]Lv[60cdee]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[59668a]Lv[00ff00]Lv[59668a]Lv[59668a]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[5e6c8d]Lv[5e6c8d]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[5e6c8d]Lv[5e6c8d]Lv[00ff00]Lv[00ff00]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[00ff00]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[00ff00]Lv[637290]Lv[00ff00]Lv[637290]Lv[637290]Lv[00ff00]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[00ff00]Lv[637290]Lv[00ff00]Lv[637290]Lv[637290]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[637290]Lv[637290]Lv[00ff00]Lv[637290]Lv[637290]Lv",
    // Frame 15.
    "[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[60cdee]Lv[59668a]Lv[59668a]Lv[59668a]Lv[60cdee]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[fea1e8]Lv[fea1e8]Lv[fea1e8]Lv[fea1e8]Lv[ed62c7]Lv[fea1e8]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv",
    // Frame 16.
    "[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[fea1e8]Lv[fea1e8]Lv[fea1e8]Lv[fea1e8]Lv[ed62c7]Lv[fea1e8]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[fea1e8]Lv[fea1e8]Lv[ed62c7]Lv[ed62c7]Lv[ffe5fa]Lv[ed62c7]Lv[ed62c7]Lv[dd58c5]Lv[fea1e8]Lv[fea1e8]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv",
    // Frame 17.
    "[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[fea1e8]Lv[fea1e8]Lv[fea1e8]Lv[fea1e8]Lv[ed62c7]Lv[fea1e8]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[fea1e8]Lv[fea1e8]Lv[ed62c7]Lv[ed62c7]Lv[ffe5fa]Lv[ed62c7]Lv[ed62c7]Lv[dd58c5]Lv[fea1e8]Lv[fea1e8]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[fea1e8]Lv[ed62c7]Lv[ed62c7]Lv[ed62c7]Lv[dd58c5]Lv[c739a5]Lv[c739a5]Lv[ffe5fa]Lv[ed62c7]Lv[ed62c7]Lv[ed62c7]Lv[fea1e8]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv",
    // Frame 18.
    "[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[fea1e8]Lv[fea1e8]Lv[fea1e8]Lv[fea1e8]Lv[ed62c7]Lv[fea1e8]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[fea1e8]Lv[fea1e8]Lv[ed62c7]Lv[ed62c7]Lv[ffe5fa]Lv[ed62c7]Lv[ed62c7]Lv[dd58c5]Lv[fea1e8]Lv[fea1e8]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[fea1e8]Lv[ed62c7]Lv[ed62c7]Lv[ed62c7]Lv[dd58c5]Lv[c739a5]Lv[c739a5]Lv[ffe5fa]Lv[ed62c7]Lv[ed62c7]Lv[ed62c7]Lv[fea1e8]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[fea1e8]Lv[ed62c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[dd58c5]Lv[c739a5]Lv[ed62c7]Lv[fea1e8]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv",
    // Frame 19.
    "[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[fea1e8]Lv[fea1e8]Lv[ed62c7]Lv[ed62c7]Lv[ffe5fa]Lv[ed62c7]Lv[ed62c7]Lv[dd58c5]Lv[fea1e8]Lv[fea1e8]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[fea1e8]Lv[ed62c7]Lv[ed62c7]Lv[ed62c7]Lv[dd58c5]Lv[c739a5]Lv[c739a5]Lv[ffe5fa]Lv[ed62c7]Lv[ed62c7]Lv[ed62c7]Lv[fea1e8]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[fea1e8]Lv[ed62c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[dd58c5]Lv[c739a5]Lv[ed62c7]Lv[fea1e8]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[ed62c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[ed62c7]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv",
    // Frame 20.
    "[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[fea1e8]Lv[ed62c7]Lv[ed62c7]Lv[ed62c7]Lv[dd58c5]Lv[c739a5]Lv[c739a5]Lv[ffe5fa]Lv[ed62c7]Lv[ed62c7]Lv[ed62c7]Lv[fea1e8]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[fea1e8]Lv[ed62c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[dd58c5]Lv[c739a5]Lv[ed62c7]Lv[fea1e8]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[ed62c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[ed62c7]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[fea1e8]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[ed62c7]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv",
    // Frame 21.
    "[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[fea1e8]Lv[ed62c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[dd58c5]Lv[c739a5]Lv[ed62c7]Lv[fea1e8]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[ed62c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[ed62c7]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[fea1e8]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[ed62c7]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[ed62c7]Lv[a838c7]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[c05dee]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv",
    // Frame 22.
    "[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[ed62c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[ed62c7]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[fea1e8]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[ed62c7]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[ed62c7]Lv[a838c7]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[c05dee]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv",
    // Frame 23.
    "[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[fea1e8]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[ed62c7]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[8195a2]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[ed62c7]Lv[a838c7]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[c05dee]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv",
    // Frame 24.
    "[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[ed62c7]Lv[a838c7]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[a838c7]Lv[a838c7]Lv[a838c7]Lv[c739a5]Lv[c05dee]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[7c8f9f]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv",
    // Frame 25.
    "[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[77899c]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[ed62c7]Lv[687893]Lv[c05dee]Lv[687893]Lv[c05dee]Lv[687893]Lv[687893]Lv[ed62c7]Lv[687893]Lv[ed62c7]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv",
    // Frame 26.
    "[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[c05dee]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[728399]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[ed62c7]Lv[687893]Lv[c05dee]Lv[687893]Lv[c05dee]Lv[687893]Lv[687893]Lv[ed62c7]Lv[687893]Lv[ed62c7]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[ed62c7]Lv[637290]Lv[637290]Lv[c05dee]Lv[637290]Lv[c05dee]Lv[637290]Lv[637290]Lv[ed62c7]Lv[637290]Lv[637290]Lv[c05dee]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv",
    // Frame 27.
    "[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[c05dee]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[6d7e96]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[ed62c7]Lv[687893]Lv[c05dee]Lv[687893]Lv[c05dee]Lv[687893]Lv[687893]Lv[ed62c7]Lv[687893]Lv[ed62c7]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[ed62c7]Lv[637290]Lv[637290]Lv[c05dee]Lv[637290]Lv[c05dee]Lv[637290]Lv[637290]Lv[ed62c7]Lv[637290]Lv[637290]Lv[c05dee]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[c05dee]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv",
    // Frame 28.
    "[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[ed62c7]Lv[687893]Lv[c05dee]Lv[687893]Lv[c05dee]Lv[687893]Lv[687893]Lv[ed62c7]Lv[687893]Lv[ed62c7]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[687893]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[ed62c7]Lv[637290]Lv[637290]Lv[c05dee]Lv[637290]Lv[c05dee]Lv[637290]Lv[637290]Lv[ed62c7]Lv[637290]Lv[637290]Lv[c05dee]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[c05dee]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[c05dee]Lv[59668a]Lv[59668a]Lv[ed62c7]Lv[59668a]Lv[59668a]Lv[59668a]Lv[ed62c7]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv",
    // Frame 29.
    "[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[ed62c7]Lv[637290]Lv[637290]Lv[c05dee]Lv[637290]Lv[c05dee]Lv[637290]Lv[637290]Lv[ed62c7]Lv[637290]Lv[637290]Lv[c05dee]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[637290]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[c05dee]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[c05dee]Lv[59668a]Lv[59668a]Lv[ed62c7]Lv[59668a]Lv[59668a]Lv[59668a]Lv[ed62c7]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[ed62c7]Lv[ed62c7]Lv[546087]Lv[546087]Lv[c05dee]Lv[546087]Lv[546087]Lv[ed62c7]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv",
    // Frame 30.
    "[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[c05dee]Lv[5e6c8d]Lv[ed62c7]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[5e6c8d]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[c05dee]Lv[59668a]Lv[59668a]Lv[ed62c7]Lv[59668a]Lv[59668a]Lv[59668a]Lv[ed62c7]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[ed62c7]Lv[ed62c7]Lv[546087]Lv[546087]Lv[c05dee]Lv[546087]Lv[546087]Lv[ed62c7]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[ed62c7]Lv[4f5a84]Lv[4f5a84]Lv[ed62c7]Lv[4f5a84]Lv[c05dee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv",
    // Frame 31.
    "[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[c05dee]Lv[59668a]Lv[59668a]Lv[ed62c7]Lv[59668a]Lv[59668a]Lv[59668a]Lv[ed62c7]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[59668a]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[ed62c7]Lv[ed62c7]Lv[546087]Lv[546087]Lv[c05dee]Lv[546087]Lv[546087]Lv[ed62c7]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[ed62c7]Lv[4f5a84]Lv[4f5a84]Lv[ed62c7]Lv[4f5a84]Lv[c05dee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ed62c7]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ed62c7]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv",
    // Frame 32.
    "[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[ed62c7]Lv[ed62c7]Lv[546087]Lv[546087]Lv[c05dee]Lv[546087]Lv[546087]Lv[ed62c7]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[546087]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[ed62c7]Lv[4f5a84]Lv[4f5a84]Lv[ed62c7]Lv[4f5a84]Lv[c05dee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ed62c7]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ed62c7]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv",
    // Frame 33.
    "[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[ed62c7]Lv[4f5a84]Lv[4f5a84]Lv[ed62c7]Lv[4f5a84]Lv[c05dee]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4f5a84]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ed62c7]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ed62c7]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv",
    // Frame 34.
    "[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ed62c7]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[ed62c7]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[4b5582]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv",
    // Frame 35.
    "[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[464f7f]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv",
    // Frame 36.
    "[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[41497c]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv",
    // Frame 37.
    "[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[3c4379]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv",
    // Frame 38.
    "[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[373d76]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv",
    // Frame 39.
    "[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[323773]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv",
    // Frame 40.
    "[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[2d3170]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv",
    // Frame 41.
    "[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[282b6d]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv",
    // Frame 42.
    "[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[23266a]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv",
    // Frame 43.
    "[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv",
    // Frame 44.
    "[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv",
    // Frame 45.
    "[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[141461]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[191a64]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv[1e2067]Lv"
  ],
  replacements: [
    makeReplacementGradient(["#a2e9ee", "#529dff", "#a2e9ee"], 1e3),
    makeReplacementGradient(["#08d8e7", "#0040ff", "#08d8e7"], 1e3)
  ],
  rCounter: 0,
  baseCounter: 0
};
var NorthernLightsGrade = {
  base: [
    // Frame 1.
    "[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[000000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[ff0000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[ff0000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[ff0000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[cb61c8]Lv[d666cd]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8b47a7]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7f859c]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 2.
    "[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[000000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[ff0000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[ff0000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[ff0000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[d666cd]Lv[d666cd]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8651a3]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[81749e]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 3.
    "[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[000000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[ff0000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[ff0000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[ff0000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[d666cd]Lv[cb62c8]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8362a1]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8362a1]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 4.
    "[b659bd]Lv[ab54b7]Lv[a050b2]Lv[000000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[ff0000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[ff0000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[ff0000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[cb62c8]Lv[c05dc2]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[81749e]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8651a3]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 5.
    "[ab54b7]Lv[a050b2]Lv[954bac]Lv[000000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[ff0000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[ff0000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[ff0000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[b659bd]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7f859c]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 6.
    "[a050b2]Lv[954bac]Lv[8b47a7]Lv[000000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[ff0000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[ff0000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[ff0000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[b659bd]Lv[ab54b7]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7d9699]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[954bac]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 7.
    "[954bac]Lv[8b47a7]Lv[8651a3]Lv[000000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[ff0000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[ff0000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[ff0000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[a050b2]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ba896]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[a050b2]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 8.
    "[8b47a7]Lv[8651a3]Lv[8362a1]Lv[000000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[ff0000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[ff0000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[ff0000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[a050b2]Lv[954bac]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[78b994]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 9.
    "[8651a3]Lv[8362a1]Lv[81749e]Lv[000000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[ff0000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[ff0000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ff0000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[954bac]Lv[8b47a7]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[77c58f]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[b659bd]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 10.
    "[8362a1]Lv[81749e]Lv[7f859c]Lv[000000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[ff0000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[ff0000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[ff0000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[8651a3]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[79c587]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 11.
    "[81749e]Lv[7f859c]Lv[7d9699]Lv[000000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[ff0000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[ff0000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[ff0000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8651a3]Lv[8362a1]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ac47f]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[cb61c8]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 12.
    "[7f859c]Lv[7d9699]Lv[7ba896]Lv[000000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[ff0000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[ff0000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[ff0000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8362a1]Lv[81749e]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7cc476]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[d666cd]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 13.
    "[7d9699]Lv[7ba896]Lv[78b994]Lv[000000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[ff0000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[ff0000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[ff0000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[81749e]Lv[7f859c]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7dc46e]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[d666cd]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 14.
    "[7ba896]Lv[78b994]Lv[77c58f]Lv[000000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ff0000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[ff0000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[ff0000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7f859c]Lv[7d9699]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ec466]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[cb62c8]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 15.
    "[78b994]Lv[77c58f]Lv[79c587]Lv[000000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[ff0000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[ff0000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[ff0000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7d9699]Lv[7ba896]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[80c35d]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 16.
    "[77c58f]Lv[79c587]Lv[7ac47f]Lv[000000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[ff0000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[ff0000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[ff0000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ba896]Lv[78b994]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[81c355]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[b659bd]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 17.
    "[79c587]Lv[7ac47f]Lv[7cc476]Lv[000000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[ff0000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[ff0000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[ff0000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[78b994]Lv[77c58f]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[80c35d]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 18.
    "[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[000000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[ff0000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[ff0000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[ff0000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[77c58f]Lv[79c587]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ec466]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[a050b2]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 19.
    "[7cc476]Lv[7dc46e]Lv[7ec466]Lv[000000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[ff0000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[ff0000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[ff0000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[79c587]Lv[7ac47f]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7dc46e]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[954bac]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 20.
    "[7dc46e]Lv[7ec466]Lv[80c35d]Lv[000000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[ff0000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[ff0000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[ff0000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[7cc476]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7cc476]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 21.
    "[7ec466]Lv[80c35d]Lv[81c355]Lv[000000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[ff0000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[ff0000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[ff0000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7cc476]Lv[7dc46e]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ac47f]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8651a3]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 22.
    "[80c35d]Lv[81c355]Lv[80c35d]Lv[000000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[ff0000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[ff0000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[ff0000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[7ec466]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[79c587]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8362a1]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 23.
    "[81c355]Lv[80c35d]Lv[7ec466]Lv[000000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ff0000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[ff0000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[ff0000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ec466]Lv[80c35d]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[77c58f]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[81749e]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 24.
    "[80c35d]Lv[7ec466]Lv[7dc46e]Lv[000000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[ff0000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[ff0000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[ff0000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[80c35d]Lv[81c355]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[78b994]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7f859c]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 25.
    "[7ec466]Lv[7dc46e]Lv[7cc476]Lv[000000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[ff0000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[ff0000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[ff0000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[81c355]Lv[80c35d]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ba896]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7d9699]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 26.
    "[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[000000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[ff0000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[ff0000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[ff0000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[80c35d]Lv[7ec466]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7d9699]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ba896]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 27.
    "[7cc476]Lv[7ac47f]Lv[79c587]Lv[000000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[ff0000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[ff0000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[ff0000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ec466]Lv[7dc46e]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7f859c]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[78b994]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 28.
    "[7ac47f]Lv[79c587]Lv[77c58f]Lv[000000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[ff0000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[ff0000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[ff0000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[7cc476]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[81749e]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[77c58f]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 29.
    "[79c587]Lv[77c58f]Lv[78b994]Lv[000000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[ff0000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ff0000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[ff0000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7cc476]Lv[7ac47f]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8362a1]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[79c587]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 30.
    "[77c58f]Lv[78b994]Lv[7ba896]Lv[000000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[ff0000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[ff0000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[ff0000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[79c587]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8651a3]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 31.
    "[78b994]Lv[7ba896]Lv[7d9699]Lv[000000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[ff0000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[ff0000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[ff0000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[79c587]Lv[77c58f]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8b47a7]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7cc476]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 32.
    "[7ba896]Lv[7d9699]Lv[7f859c]Lv[000000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[ff0000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[ff0000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[ff0000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[77c58f]Lv[78b994]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[954bac]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 33.
    "[7d9699]Lv[7f859c]Lv[81749e]Lv[000000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[ff0000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[ff0000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[ff0000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[78b994]Lv[7ba896]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[a050b2]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ec466]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 34.
    "[7f859c]Lv[81749e]Lv[8362a1]Lv[000000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[ff0000]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[ff0000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[ff0000]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ba896]Lv[7d9699]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ab54b7]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[80c35d]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 35.
    "[81749e]Lv[8362a1]Lv[8651a3]Lv[000000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[ff0000]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[ff0000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[ff0000]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7d9699]Lv[7f859c]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[b659bd]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[81c355]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 36.
    "[8362a1]Lv[8651a3]Lv[8b47a7]Lv[000000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[ff0000]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[ff0000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[ff0000]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7f859c]Lv[81749e]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[c05dc2]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[80c35d]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 37.
    "[8651a3]Lv[8b47a7]Lv[954bac]Lv[000000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[ff0000]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[ff0000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[ff0000]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[81749e]Lv[8362a1]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[cb61c8]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ec466]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 38.
    "[8b47a7]Lv[954bac]Lv[a050b2]Lv[000000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[ff0000]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ff0000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[ff0000]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8362a1]Lv[8651a3]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[d666cd]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 39.
    "[954bac]Lv[a050b2]Lv[ab54b7]Lv[000000]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[ff0000]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[ff0000]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[ff0000]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8651a3]Lv[8b47a7]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[d666cd]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7cc476]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 40.
    "[a050b2]Lv[ab54b7]Lv[b659bd]Lv[000000]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[ff0000]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[ff0000]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[ff0000]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[8b47a7]Lv[954bac]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[cb62c8]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 41.
    "[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[000000]Lv[d666cd]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[ff0000]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[ff0000]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[ff0000]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[954bac]Lv[a050b2]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[c05dc2]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[79c587]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 42.
    "[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[000000]Lv[d666cd]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[ff0000]Lv[7ec466]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[ff0000]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[ff0000]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[a050b2]Lv[ab54b7]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[b659bd]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[77c58f]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 43.
    "[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[000000]Lv[cb62c8]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[ff0000]Lv[7dc46e]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[ff0000]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[ff0000]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[ab54b7]Lv[b659bd]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ab54b7]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[78b994]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 44.
    "[cb61c8]Lv[d666cd]Lv[d666cd]Lv[000000]Lv[c05dc2]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[ff0000]Lv[7cc476]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[ff0000]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[ff0000]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[b659bd]Lv[c05dc2]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[a050b2]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7ba896]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv",
    // Frame 45.
    "[d666cd]Lv[d666cd]Lv[cb62c8]Lv[000000]Lv[b659bd]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[7f859c]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[7ec466]Lv[7dc46e]Lv[ff0000]Lv[7ac47f]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ab54b7]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[d666cd]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ab54b7]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[8362a1]Lv[81749e]Lv[ff0000]Lv[7d9699]Lv[7ba896]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[81c355]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[79c587]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[954bac]Lv[a050b2]Lv[ff0000]Lv[b659bd]Lv[c05dc2]Lv[cb61c8]Lv[d666cd]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[a050b2]Lv[954bac]Lv[8b47a7]Lv[8651a3]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[78b994]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[7ec466]Lv[80c35d]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[77c58f]Lv[78b994]Lv[7ba896]Lv[7d9699]Lv[7f859c]Lv[81749e]Lv[8362a1]Lv[8651a3]Lv[8b47a7]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[c05dc2]Lv[cb61c8]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[954bac]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[77c58f]Lv[79c587]Lv[7ac47f]Lv[7cc476]Lv[7dc46e]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[7d9699]Lv[000000]Lv[000000]Lv[000000]Lv[ff0000]Lv[ff0000]Lv[ff0000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv[000000]Lv"
  ],
  replacements: [
    makeReplacementGradient(["#745c71", "#5f7767", "#695267"], 500)
  ],
  rCounter: 0,
  baseCounter: 0
};
var ValentinesGrade = {
  base: [
    // Frame 1.
    "[ffd6e7]Lv[ffd6e7]Lv[00ff00]Lv[00ff00]Lv[ffd9e9]Lv[00ff00]Lv[00ff00]Lv[ffd9e9]Lv[ffdcea]Lv[ffdcea]Lv[0000ff]Lv[ffdcea]Lv[ffdfec]Lv[ffdfec]Lv[ffdfec]Lv[ffdfec]Lv[ffe2ee]Lv[ffe2ee]Lv[ffe2ee]Lv[ffe2ee]Lv[ffe5f0]Lv[ffe5f0]Lv[ffe5f0]Lv[ffe5f0]Lv[ffe8f1]Lv[ffe8f1]Lv[ffe8f1]Lv[ffe8f1]Lv[ffeaf3]Lv[ffeaf3]Lv[ffeaf3]Lv[ffeaf3]Lv[ffedf5]Lv[ffedf5]Lv[0000ff]Lv[ffedf5]Lv[fff0f6]Lv[fff0f6]Lv[00ff00]Lv[00ff00]Lv[fff3f8]Lv[00ff00]Lv[00ff00]Lv[fff3f8]Lv[fff6fa]Lv[fff6fa]Lv[fff6fa]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fffcfd]Lv[fffcfd]Lv[fffcfd]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[fff7fa]Lv[fff7fa]Lv[ff0000]Lv[ffeff6]Lv[ff0000]Lv[ffeff6]Lv[ffe7f1]Lv[ff0000]Lv[ff0000]Lv[ffe7f1]Lv[ffdfed]Lv[ffdfed]Lv[ffdfed]Lv[0000ff]Lv[ffd7e8]Lv[ffd7e8]Lv[ffd7e8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffc7df]Lv[ffc7df]Lv[ffc7df]Lv[ffc7df]Lv[ffbfda]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb7d6]Lv[ffb7d6]Lv[ffb7d6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffafd1]Lv[ffafd1]Lv[ffa7cd]Lv[ff0000]Lv[ffa7cd]Lv[ffa7cd]Lv[ff9fc8]Lv[ff0000]Lv[ff0000]Lv[ff9fc8]Lv[ff97c4]Lv[ff0000]Lv[ff97c4]Lv[ff0000]Lv[ff8fbf]Lv[ff8fbf]Lv[ff0000]Lv[ff8fbf]Lv[ff8fbf]Lv[ff8fbf]Lv[ff8fbf]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ff94c2]Lv[ff94c2]Lv[ff99c5]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ff9ec8]Lv[ff9ec8]Lv[ff9ec8]Lv[ff9ec8]Lv[ffa3ca]Lv[ffa3ca]Lv[ffa3ca]Lv[00ff00]Lv[ffa8cd]Lv[ffa8cd]Lv[ffa8cd]Lv[ffa8cd]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffadd0]Lv[ffb2d3]Lv[ffb2d3]Lv[ff0000]Lv[ff0000]Lv[ffb8d6]Lv[ffb8d6]Lv[ff0000]Lv[ff0000]Lv[ffbdd9]Lv[ffbdd9]Lv[ffbdd9]Lv[ff0000]Lv[ffc2dc]Lv[ffc2dc]Lv[ffc2dc]Lv[ff0000]Lv[ff0000]Lv[ffc7de]Lv[ffc7de]Lv[ffc7de]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffcce1]Lv[ffd1e4]Lv[ffd1e4]Lv[ffd1e4]Lv[00ff00]Lv[ffd6e7]Lv[ffd6e7]Lv[ffd6e7]Lv[ffd6e7]Lv",
    // Frame 2.
    "[ffdfef]Lv[ffdfef]Lv[00ff00]Lv[00ff00]Lv[ffe2f1]Lv[00ff00]Lv[00ff00]Lv[ffe2f1]Lv[ffe5f3]Lv[ffe5f3]Lv[0000ff]Lv[ffe5f3]Lv[ffe8f5]Lv[ffe8f5]Lv[ffe8f5]Lv[ffe8f5]Lv[ffebf7]Lv[ffebf7]Lv[ffebf7]Lv[ffebf7]Lv[ffeef8]Lv[ffeef8]Lv[ffeef8]Lv[ffeef8]Lv[fff1fa]Lv[fff1fa]Lv[fff1fa]Lv[fff1fa]Lv[fff4fc]Lv[fff4fc]Lv[fff4fc]Lv[fff4fc]Lv[fff7fd]Lv[fff7fd]Lv[0000ff]Lv[fff7fd]Lv[fffaff]Lv[fffaff]Lv[00ff00]Lv[00ff00]Lv[fffdff]Lv[00ff00]Lv[00ff00]Lv[fffdff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[fffeff]Lv[fffeff]Lv[fffeff]Lv[ff0000]Lv[ff0000]Lv[fff6fd]Lv[fff6fd]Lv[ff0000]Lv[ffedf8]Lv[ff0000]Lv[ffedf8]Lv[ffe5f4]Lv[ff0000]Lv[ff0000]Lv[ffe5f4]Lv[ffddee]Lv[ffddee]Lv[ffddee]Lv[0000ff]Lv[ffd5ea]Lv[ffd5ea]Lv[ffd5ea]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffc4e0]Lv[ffc4e0]Lv[ffc4e0]Lv[ffc4e0]Lv[ffbcdc]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb4d7]Lv[ffb4d7]Lv[ffb4d7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffacd3]Lv[ffacd3]Lv[ffa3ce]Lv[ff0000]Lv[ffa3ce]Lv[ffa3ce]Lv[ff9bc9]Lv[ff0000]Lv[ff0000]Lv[ff9bc9]Lv[ff93c4]Lv[ff0000]Lv[ff93c4]Lv[ff0000]Lv[ff93c4]Lv[ff93c4]Lv[ff0000]Lv[ff93c4]Lv[ff98c7]Lv[ff98c7]Lv[ff98c7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ff9dca]Lv[ff9dca]Lv[ffa2ce]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa8d0]Lv[ffa8d0]Lv[ffa8d0]Lv[ffa8d0]Lv[ffadd3]Lv[ffadd3]Lv[ffadd3]Lv[00ff00]Lv[ffb2d6]Lv[ffb2d6]Lv[ffb2d6]Lv[ffb2d6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffb7d9]Lv[ffbddc]Lv[ffbddc]Lv[ff0000]Lv[ff0000]Lv[ffc2df]Lv[ffc2df]Lv[ff0000]Lv[ff0000]Lv[ffc7e2]Lv[ffc7e2]Lv[ffc7e2]Lv[ff0000]Lv[ffcde4]Lv[ffcde4]Lv[ffcde4]Lv[ff0000]Lv[ff0000]Lv[ffd2e7]Lv[ffd2e7]Lv[ffd2e7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffd7ea]Lv[ffdced]Lv[ffdced]Lv[ffdced]Lv[00ff00]Lv[ffdced]Lv[ffdced]Lv[ffdced]Lv[ffdced]Lv",
    // Frame 3.
    "[ffe8f7]Lv[ffe8f7]Lv[00ff00]Lv[00ff00]Lv[ffebf9]Lv[00ff00]Lv[00ff00]Lv[ffebf9]Lv[ffeefb]Lv[ffeefb]Lv[0000ff]Lv[ffeefb]Lv[fff2fd]Lv[fff2fd]Lv[fff2fd]Lv[fff2fd]Lv[fff5fe]Lv[fff5fe]Lv[fff5fe]Lv[fff5fe]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[fffaff]Lv[fffaff]Lv[fffaff]Lv[fffaff]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[fffcff]Lv[fffcff]Lv[fffcff]Lv[ff0000]Lv[ff0000]Lv[fff4fe]Lv[fff4fe]Lv[ff0000]Lv[ffebfa]Lv[ff0000]Lv[ffebfa]Lv[ffe3f5]Lv[ff0000]Lv[ff0000]Lv[ffe3f5]Lv[ffdaf1]Lv[ffdaf1]Lv[ffdaf1]Lv[0000ff]Lv[ffd2eb]Lv[ffd2eb]Lv[ffd2eb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffc1e2]Lv[ffc1e2]Lv[ffc1e2]Lv[ffc1e2]Lv[ffb9dd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb0d8]Lv[ffb0d8]Lv[ffb0d8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffa8d3]Lv[ffa8d3]Lv[ff9fcf]Lv[ff0000]Lv[ff9fcf]Lv[ff9fcf]Lv[ff97ca]Lv[ff0000]Lv[ff0000]Lv[ff97ca]Lv[ff97ca]Lv[ff0000]Lv[ff97ca]Lv[ff0000]Lv[ff9ccd]Lv[ff9ccd]Lv[ff0000]Lv[ff9ccd]Lv[ffa1d0]Lv[ffa1d0]Lv[ffa1d0]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffa7d3]Lv[ffa7d3]Lv[ffacd5]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb1d8]Lv[ffb1d8]Lv[ffb1d8]Lv[ffb1d8]Lv[ffb7db]Lv[ffb7db]Lv[ffb7db]Lv[00ff00]Lv[ffbcdf]Lv[ffbcdf]Lv[ffbcdf]Lv[ffbcdf]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffc2e2]Lv[ffc7e5]Lv[ffc7e5]Lv[ff0000]Lv[ff0000]Lv[ffcde8]Lv[ffcde8]Lv[ff0000]Lv[ff0000]Lv[ffd2ea]Lv[ffd2ea]Lv[ffd2ea]Lv[ff0000]Lv[ffd7ed]Lv[ffd7ed]Lv[ffd7ed]Lv[ff0000]Lv[ff0000]Lv[ffddf1]Lv[ffddf1]Lv[ffddf1]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe2f4]Lv[ffe2f4]Lv[ffe2f4]Lv[ffe2f4]Lv[00ff00]Lv[ffe5f6]Lv[ffe5f6]Lv[ffe5f6]Lv[ffe5f6]Lv",
    // Frame 4.
    "[fff1ff]Lv[fff1ff]Lv[00ff00]Lv[00ff00]Lv[fff4ff]Lv[00ff00]Lv[00ff00]Lv[fff4ff]Lv[fff8ff]Lv[fff8ff]Lv[0000ff]Lv[fff8ff]Lv[fffbff]Lv[fffbff]Lv[fffbff]Lv[fffbff]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[fffaff]Lv[fffaff]Lv[fffaff]Lv[ff0000]Lv[ff0000]Lv[fff1ff]Lv[fff1ff]Lv[ff0000]Lv[ffe8fb]Lv[ff0000]Lv[ffe8fb]Lv[ffe0f7]Lv[ff0000]Lv[ff0000]Lv[ffe0f7]Lv[ffd7f1]Lv[ffd7f1]Lv[ffd7f1]Lv[0000ff]Lv[ffcfec]Lv[ffcfec]Lv[ffcfec]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffbde2]Lv[ffbde2]Lv[ffbde2]Lv[ffbde2]Lv[ffb5de]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffacd8]Lv[ffacd8]Lv[ffacd8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffa3d4]Lv[ffa3d4]Lv[ff9bcf]Lv[ff0000]Lv[ff9bcf]Lv[ff9bcf]Lv[ff9bcf]Lv[ff0000]Lv[ff0000]Lv[ff9bcf]Lv[ffa0d2]Lv[ff0000]Lv[ffa0d2]Lv[ff0000]Lv[ffa5d5]Lv[ffa5d5]Lv[ff0000]Lv[ffa5d5]Lv[ffabd8]Lv[ffabd8]Lv[ffabd8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffb0da]Lv[ffb0da]Lv[ffb6de]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffbbe1]Lv[ffbbe1]Lv[ffbbe1]Lv[ffbbe1]Lv[ffc0e4]Lv[ffc0e4]Lv[ffc0e4]Lv[00ff00]Lv[ffc7e7]Lv[ffc7e7]Lv[ffc7e7]Lv[ffc7e7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffcceb]Lv[ffd2ee]Lv[ffd2ee]Lv[ff0000]Lv[ff0000]Lv[ffd7f0]Lv[ffd7f0]Lv[ff0000]Lv[ff0000]Lv[ffddf3]Lv[ffddf3]Lv[ffddf3]Lv[ff0000]Lv[ffe2f7]Lv[ffe2f7]Lv[ffe2f7]Lv[ff0000]Lv[ff0000]Lv[ffe7fa]Lv[ffe7fa]Lv[ffe7fa]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe7fa]Lv[ffebfc]Lv[ffebfc]Lv[ffebfc]Lv[00ff00]Lv[ffeefd]Lv[ffeefd]Lv[ffeefd]Lv[ffeefd]Lv",
    // Frame 5.
    "[fffaff]Lv[fffaff]Lv[00ff00]Lv[00ff00]Lv[fffdff]Lv[00ff00]Lv[00ff00]Lv[fffdff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[ff0000]Lv[ff0000]Lv[ffeeff]Lv[ffeeff]Lv[ff0000]Lv[ffe5fc]Lv[ff0000]Lv[ffe5fc]Lv[ffdcf7]Lv[ff0000]Lv[ff0000]Lv[ffdcf7]Lv[ffd3f1]Lv[ffd3f1]Lv[ffd3f1]Lv[0000ff]Lv[ffcaed]Lv[ffcaed]Lv[ffcaed]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb9e3]Lv[ffb9e3]Lv[ffb9e3]Lv[ffb9e3]Lv[ffb0dd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa7d9]Lv[ffa7d9]Lv[ffa7d9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ff9ed3]Lv[ff9ed3]Lv[ff9ed3]Lv[ff0000]Lv[ff9ed3]Lv[ff9ed3]Lv[ffa4d7]Lv[ff0000]Lv[ff0000]Lv[ffa4d7]Lv[ffa9da]Lv[ff0000]Lv[ffa9da]Lv[ff0000]Lv[ffafdd]Lv[ffafdd]Lv[ff0000]Lv[ffafdd]Lv[ffb4df]Lv[ffb4df]Lv[ffb4df]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffbae3]Lv[ffbae3]Lv[ffbfe6]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffc5e9]Lv[ffc5e9]Lv[ffc5e9]Lv[ffc5e9]Lv[ffcced]Lv[ffcced]Lv[ffcced]Lv[00ff00]Lv[ffd1f0]Lv[ffd1f0]Lv[ffd1f0]Lv[ffd1f0]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffd7f3]Lv[ffdcf6]Lv[ffdcf6]Lv[ff0000]Lv[ff0000]Lv[ffe2f9]Lv[ffe2f9]Lv[ff0000]Lv[ff0000]Lv[ffe7fc]Lv[ffe7fc]Lv[ffe7fc]Lv[ff0000]Lv[ffedff]Lv[ffedff]Lv[ffedff]Lv[ff0000]Lv[ff0000]Lv[ffedff]Lv[ffedff]Lv[ffedff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fff0ff]Lv[fff3ff]Lv[fff3ff]Lv[fff3ff]Lv[00ff00]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv",
    // Frame 6.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[fffcff]Lv[fffcff]Lv[fffcff]Lv[fffcff]Lv[ff0000]Lv[fff3ff]Lv[fff3ff]Lv[fff3ff]Lv[ff0000]Lv[ff0000]Lv[ffeaff]Lv[ffeaff]Lv[ff0000]Lv[ffe1fc]Lv[ff0000]Lv[ffe1fc]Lv[ffd8f6]Lv[ff0000]Lv[ff0000]Lv[ffd8f6]Lv[ffcff2]Lv[ffcff2]Lv[ffcff2]Lv[0000ff]Lv[ffc5ec]Lv[ffc5ec]Lv[ffc5ec]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb3e2]Lv[ffb3e2]Lv[ffb3e2]Lv[ffb3e2]Lv[ffaadd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa1d8]Lv[ffa1d8]Lv[ffa1d8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffa1d8]Lv[ffa1d8]Lv[ffa7db]Lv[ff0000]Lv[ffa7db]Lv[ffa7db]Lv[ffadde]Lv[ff0000]Lv[ff0000]Lv[ffadde]Lv[ffb2e2]Lv[ff0000]Lv[ffb2e2]Lv[ff0000]Lv[ffb8e4]Lv[ffb8e4]Lv[ff0000]Lv[ffb8e4]Lv[ffbee7]Lv[ffbee7]Lv[ffbee7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffc3eb]Lv[ffc3eb]Lv[ffc9ee]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffd0f2]Lv[ffd0f2]Lv[ffd0f2]Lv[ffd0f2]Lv[ffd5f5]Lv[ffd5f5]Lv[ffd5f5]Lv[00ff00]Lv[ffdbf8]Lv[ffdbf8]Lv[ffdbf8]Lv[ffdbf8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe1fb]Lv[ffe6fe]Lv[ffe6fe]Lv[ff0000]Lv[ff0000]Lv[ffecff]Lv[ffecff]Lv[ff0000]Lv[ff0000]Lv[fff2ff]Lv[fff2ff]Lv[fff2ff]Lv[ff0000]Lv[fff2ff]Lv[fff2ff]Lv[fff2ff]Lv[ff0000]Lv[ff0000]Lv[fff5ff]Lv[fff5ff]Lv[fff5ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fff8ff]Lv[fffcff]Lv[fffcff]Lv[fffcff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 7.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[ff0000]Lv[ffeeff]Lv[ffeeff]Lv[ffeeff]Lv[ff0000]Lv[ff0000]Lv[ffe5ff]Lv[ffe5ff]Lv[ff0000]Lv[ffdbfa]Lv[ff0000]Lv[ffdbfa]Lv[ffd2f6]Lv[ff0000]Lv[ff0000]Lv[ffd2f6]Lv[ffc9f0]Lv[ffc9f0]Lv[ffc9f0]Lv[0000ff]Lv[ffc0eb]Lv[ffc0eb]Lv[ffc0eb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffade1]Lv[ffade1]Lv[ffade1]Lv[ffade1]Lv[ffa4db]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa4db]Lv[ffa4db]Lv[ffa4db]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffaadf]Lv[ffaadf]Lv[ffb0e2]Lv[ff0000]Lv[ffb0e2]Lv[ffb0e2]Lv[ffb5e6]Lv[ff0000]Lv[ff0000]Lv[ffb5e6]Lv[ffbbe8]Lv[ff0000]Lv[ffbbe8]Lv[ff0000]Lv[ffc1eb]Lv[ffc1eb]Lv[ff0000]Lv[ffc1eb]Lv[ffc7ef]Lv[ffc7ef]Lv[ffc7ef]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffccf2]Lv[ffccf2]Lv[ffd3f6]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffd9f9]Lv[ffd9f9]Lv[ffd9f9]Lv[ffd9f9]Lv[ffdffd]Lv[ffdffd]Lv[ffdffd]Lv[00ff00]Lv[ffe5ff]Lv[ffe5ff]Lv[ffe5ff]Lv[ffe5ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffeaff]Lv[fff0ff]Lv[fff0ff]Lv[ff0000]Lv[ff0000]Lv[fff6ff]Lv[fff6ff]Lv[ff0000]Lv[ff0000]Lv[fff6ff]Lv[fff6ff]Lv[fff6ff]Lv[ff0000]Lv[fff9ff]Lv[fff9ff]Lv[fff9ff]Lv[ff0000]Lv[ff0000]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 8.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fffbff]Lv[fffbff]Lv[fffbff]Lv[0000ff]Lv[fff1ff]Lv[fff1ff]Lv[fff1ff]Lv[fff1ff]Lv[ff0000]Lv[ffe8ff]Lv[ffe8ff]Lv[ffe8ff]Lv[ff0000]Lv[ff0000]Lv[ffdffe]Lv[ffdffe]Lv[ff0000]Lv[ffd5f9]Lv[ff0000]Lv[ffd5f9]Lv[ffccf4]Lv[ff0000]Lv[ff0000]Lv[ffccf4]Lv[ffc3ef]Lv[ffc3ef]Lv[ffc3ef]Lv[0000ff]Lv[ffb9e9]Lv[ffb9e9]Lv[ffb9e9]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa7df]Lv[ffa7df]Lv[ffa7df]Lv[ffa7df]Lv[ffa7df]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffade2]Lv[ffade2]Lv[ffade2]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffb2e6]Lv[ffb2e6]Lv[ffb8e9]Lv[ff0000]Lv[ffb8e9]Lv[ffb8e9]Lv[ffbeeb]Lv[ff0000]Lv[ff0000]Lv[ffbeeb]Lv[ffc4ef]Lv[ff0000]Lv[ffc4ef]Lv[ff0000]Lv[ffcaf2]Lv[ffcaf2]Lv[ff0000]Lv[ffcaf2]Lv[ffd0f6]Lv[ffd0f6]Lv[ffd0f6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffd7f9]Lv[ffd7f9]Lv[ffdcfd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffe2ff]Lv[ffe2ff]Lv[ffe2ff]Lv[ffe2ff]Lv[ffe8ff]Lv[ffe8ff]Lv[ffe8ff]Lv[00ff00]Lv[ffeeff]Lv[ffeeff]Lv[ffeeff]Lv[ffeeff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fff4ff]Lv[fff9ff]Lv[fff9ff]Lv[ff0000]Lv[ff0000]Lv[fff9ff]Lv[fff9ff]Lv[ff0000]Lv[ff0000]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 9.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fff4ff]Lv[fff4ff]Lv[fff4ff]Lv[0000ff]Lv[ffebff]Lv[ffebff]Lv[ffebff]Lv[ffebff]Lv[ff0000]Lv[ffe1ff]Lv[ffe1ff]Lv[ffe1ff]Lv[ff0000]Lv[ff0000]Lv[ffd8fc]Lv[ffd8fc]Lv[ff0000]Lv[ffcef7]Lv[ff0000]Lv[ffcef7]Lv[ffc5f2]Lv[ff0000]Lv[ff0000]Lv[ffc5f2]Lv[ffbcec]Lv[ffbcec]Lv[ffbcec]Lv[0000ff]Lv[ffb2e7]Lv[ffb2e7]Lv[ffb2e7]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa9e1]Lv[ffa9e1]Lv[ffa9e1]Lv[ffa9e1]Lv[ffafe5]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb5e8]Lv[ffb5e8]Lv[ffb5e8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffbaec]Lv[ffbaec]Lv[ffc0ee]Lv[ff0000]Lv[ffc0ee]Lv[ffc0ee]Lv[ffc6f2]Lv[ff0000]Lv[ff0000]Lv[ffc6f2]Lv[ffccf5]Lv[ff0000]Lv[ffccf5]Lv[ff0000]Lv[ffd2f9]Lv[ffd2f9]Lv[ff0000]Lv[ffd2f9]Lv[ffd9fc]Lv[ffd9fc]Lv[ffd9fc]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffdfff]Lv[ffdfff]Lv[ffe5ff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffebff]Lv[ffebff]Lv[ffebff]Lv[ffebff]Lv[fff1ff]Lv[fff1ff]Lv[fff1ff]Lv[00ff00]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fffcff]Lv[fffcff]Lv[fffcff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 10.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffedff]Lv[ffedff]Lv[ffedff]Lv[0000ff]Lv[ffe3ff]Lv[ffe3ff]Lv[ffe3ff]Lv[ffe3ff]Lv[ff0000]Lv[ffdaff]Lv[ffdaff]Lv[ffdaff]Lv[ff0000]Lv[ff0000]Lv[ffd0f9]Lv[ffd0f9]Lv[ff0000]Lv[ffc7f4]Lv[ff0000]Lv[ffc7f4]Lv[ffbdee]Lv[ff0000]Lv[ff0000]Lv[ffbdee]Lv[ffb4e9]Lv[ffb4e9]Lv[ffb4e9]Lv[0000ff]Lv[ffaae3]Lv[ffaae3]Lv[ffaae3]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb0e7]Lv[ffb0e7]Lv[ffb0e7]Lv[ffb0e7]Lv[ffb6ea]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffbcee]Lv[ffbcee]Lv[ffbcee]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffc2f0]Lv[ffc2f0]Lv[ffc8f4]Lv[ff0000]Lv[ffc8f4]Lv[ffc8f4]Lv[ffcef8]Lv[ff0000]Lv[ff0000]Lv[ffcef8]Lv[ffd4fb]Lv[ff0000]Lv[ffd4fb]Lv[ff0000]Lv[ffdbff]Lv[ffdbff]Lv[ff0000]Lv[ffdbff]Lv[ffe1ff]Lv[ffe1ff]Lv[ffe1ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe7ff]Lv[ffe7ff]Lv[ffedff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fff3ff]Lv[fff3ff]Lv[fff3ff]Lv[fff3ff]Lv[fff9ff]Lv[fff9ff]Lv[fff9ff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 11.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[fff8ff]Lv[fff8ff]Lv[fff8ff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffe5ff]Lv[ffe5ff]Lv[ffe5ff]Lv[0000ff]Lv[ffdbff]Lv[ffdbff]Lv[ffdbff]Lv[ffdbff]Lv[ff0000]Lv[ffd1fa]Lv[ffd1fa]Lv[ffd1fa]Lv[ff0000]Lv[ff0000]Lv[ffc8f5]Lv[ffc8f5]Lv[ff0000]Lv[ffbeef]Lv[ff0000]Lv[ffbeef]Lv[ffb5eb]Lv[ff0000]Lv[ff0000]Lv[ffb5eb]Lv[ffabe5]Lv[ffabe5]Lv[ffabe5]Lv[0000ff]Lv[ffabe5]Lv[ffabe5]Lv[ffabe5]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb7ec]Lv[ffb7ec]Lv[ffb7ec]Lv[ffb7ec]Lv[ffbdef]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffc3f2]Lv[ffc3f2]Lv[ffc3f2]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffc9f5]Lv[ffc9f5]Lv[ffcff9]Lv[ff0000]Lv[ffcff9]Lv[ffcff9]Lv[ffd5fd]Lv[ff0000]Lv[ff0000]Lv[ffd5fd]Lv[ffdcff]Lv[ff0000]Lv[ffdcff]Lv[ff0000]Lv[ffe2ff]Lv[ffe2ff]Lv[ff0000]Lv[ffe2ff]Lv[ffe8ff]Lv[ffe8ff]Lv[ffe8ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffeeff]Lv[ffeeff]Lv[fff4ff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fffaff]Lv[fffaff]Lv[fffaff]Lv[fffaff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 12.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[fff8ff]Lv[00ff00]Lv[00ff00]Lv[fff8ff]Lv[ffefff]Lv[ffefff]Lv[ffefff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffdcff]Lv[ffdcff]Lv[ffdcff]Lv[0000ff]Lv[ffd2fb]Lv[ffd2fb]Lv[ffd2fb]Lv[ffd2fb]Lv[ff0000]Lv[ffc8f6]Lv[ffc8f6]Lv[ffc8f6]Lv[ff0000]Lv[ff0000]Lv[ffbff0]Lv[ffbff0]Lv[ff0000]Lv[ffb5eb]Lv[ff0000]Lv[ffb5eb]Lv[fface5]Lv[ff0000]Lv[ff0000]Lv[fface5]Lv[fface5]Lv[fface5]Lv[fface5]Lv[0000ff]Lv[ffb2e9]Lv[ffb2e9]Lv[ffb2e9]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffbef0]Lv[ffbef0]Lv[ffbef0]Lv[ffbef0]Lv[ffc4f2]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffcaf6]Lv[ffcaf6]Lv[ffcaf6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffd0fa]Lv[ffd0fa]Lv[ffd6fd]Lv[ff0000]Lv[ffd6fd]Lv[ffd6fd]Lv[ffddff]Lv[ff0000]Lv[ff0000]Lv[ffddff]Lv[ffe3ff]Lv[ff0000]Lv[ffe3ff]Lv[ff0000]Lv[ffe9ff]Lv[ffe9ff]Lv[ff0000]Lv[ffe9ff]Lv[ffefff]Lv[ffefff]Lv[ffefff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fff5ff]Lv[fff5ff]Lv[fffbff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 13.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[fff8ff]Lv[fff8ff]Lv[00ff00]Lv[00ff00]Lv[ffefff]Lv[00ff00]Lv[00ff00]Lv[ffefff]Lv[ffe5ff]Lv[ffe5ff]Lv[ffe5ff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffd2fb]Lv[ffd2fb]Lv[ffd2fb]Lv[0000ff]Lv[ffc8f6]Lv[ffc8f6]Lv[ffc8f6]Lv[ffc8f6]Lv[ff0000]Lv[ffbff0]Lv[ffbff0]Lv[ffbff0]Lv[ff0000]Lv[ff0000]Lv[ffb5eb]Lv[ffb5eb]Lv[ff0000]Lv[ffabe5]Lv[ff0000]Lv[ffabe5]Lv[ffabe5]Lv[ff0000]Lv[ff0000]Lv[ffabe5]Lv[ffb1e9]Lv[ffb1e9]Lv[ffb1e9]Lv[0000ff]Lv[ffb7ec]Lv[ffb7ec]Lv[ffb7ec]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffc3f2]Lv[ffc3f2]Lv[ffc3f2]Lv[ffc3f2]Lv[ffc9f6]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffcff9]Lv[ffcff9]Lv[ffcff9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffd5fd]Lv[ffd5fd]Lv[ffddff]Lv[ff0000]Lv[ffddff]Lv[ffddff]Lv[ffe3ff]Lv[ff0000]Lv[ff0000]Lv[ffe3ff]Lv[ffe9ff]Lv[ff0000]Lv[ffe9ff]Lv[ff0000]Lv[ffefff]Lv[ffefff]Lv[ff0000]Lv[ffefff]Lv[fff5ff]Lv[fff5ff]Lv[fff5ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fffbff]Lv[fffbff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 14.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[fff7ff]Lv[fff7ff]Lv[0000ff]Lv[fff7ff]Lv[ffeeff]Lv[ffeeff]Lv[00ff00]Lv[00ff00]Lv[ffe4ff]Lv[00ff00]Lv[00ff00]Lv[ffe4ff]Lv[ffdbff]Lv[ffdbff]Lv[ffdbff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffc7f5]Lv[ffc7f5]Lv[ffc7f5]Lv[0000ff]Lv[ffbeef]Lv[ffbeef]Lv[ffbeef]Lv[ffbeef]Lv[ff0000]Lv[ffb4ea]Lv[ffb4ea]Lv[ffb4ea]Lv[ff0000]Lv[ff0000]Lv[ffabe4]Lv[ffabe4]Lv[ff0000]Lv[ffabe4]Lv[ff0000]Lv[ffabe4]Lv[ffb1e8]Lv[ff0000]Lv[ff0000]Lv[ffb1e8]Lv[ffb7eb]Lv[ffb7eb]Lv[ffb7eb]Lv[0000ff]Lv[ffbdef]Lv[ffbdef]Lv[ffbdef]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffc9f5]Lv[ffc9f5]Lv[ffc9f5]Lv[ffc9f5]Lv[ffcff8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffd5fc]Lv[ffd5fc]Lv[ffd5fc]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffdcff]Lv[ffdcff]Lv[ffe2ff]Lv[ff0000]Lv[ffe2ff]Lv[ffe2ff]Lv[ffe8ff]Lv[ff0000]Lv[ff0000]Lv[ffe8ff]Lv[ffeeff]Lv[ff0000]Lv[ffeeff]Lv[ff0000]Lv[fff4ff]Lv[fff4ff]Lv[ff0000]Lv[fff4ff]Lv[fffaff]Lv[fffaff]Lv[fffaff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 15.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[fff5ff]Lv[fff5ff]Lv[fff5ff]Lv[fff5ff]Lv[ffecff]Lv[ffecff]Lv[0000ff]Lv[ffecff]Lv[ffe2ff]Lv[ffe2ff]Lv[00ff00]Lv[00ff00]Lv[ffd9fe]Lv[00ff00]Lv[00ff00]Lv[ffd9fe]Lv[ffcff8]Lv[ffcff8]Lv[ffcff8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffbced]Lv[ffbced]Lv[ffbced]Lv[0000ff]Lv[ffb3e8]Lv[ffb3e8]Lv[ffb3e8]Lv[ffb3e8]Lv[ff0000]Lv[ffaae2]Lv[ffaae2]Lv[ffaae2]Lv[ff0000]Lv[ff0000]Lv[ffaae2]Lv[ffaae2]Lv[ff0000]Lv[ffafe6]Lv[ff0000]Lv[ffafe6]Lv[ffb5ea]Lv[ff0000]Lv[ff0000]Lv[ffb5ea]Lv[ffbbed]Lv[ffbbed]Lv[ffbbed]Lv[0000ff]Lv[ffc1ef]Lv[ffc1ef]Lv[ffc1ef]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffcdf7]Lv[ffcdf7]Lv[ffcdf7]Lv[ffcdf7]Lv[ffd3fa]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffdafe]Lv[ffdafe]Lv[ffdafe]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe0ff]Lv[ffe0ff]Lv[ffe6ff]Lv[ff0000]Lv[ffe6ff]Lv[ffe6ff]Lv[ffecff]Lv[ff0000]Lv[ff0000]Lv[ffecff]Lv[fff2ff]Lv[ff0000]Lv[fff2ff]Lv[ff0000]Lv[fff8ff]Lv[fff8ff]Lv[ff0000]Lv[fff8ff]Lv[fffeff]Lv[fffeff]Lv[fffeff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fffeff]Lv[fffeff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 16.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[fffcff]Lv[fffcff]Lv[fffcff]Lv[fffcff]Lv[fff3ff]Lv[fff3ff]Lv[fff3ff]Lv[fff3ff]Lv[ffe9ff]Lv[ffe9ff]Lv[ffe9ff]Lv[ffe9ff]Lv[ffe0ff]Lv[ffe0ff]Lv[0000ff]Lv[ffe0ff]Lv[ffd7fb]Lv[ffd7fb]Lv[00ff00]Lv[00ff00]Lv[ffcdf5]Lv[00ff00]Lv[00ff00]Lv[ffcdf5]Lv[ffc4f1]Lv[ffc4f1]Lv[ffc4f1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffb1e6]Lv[ffb1e6]Lv[ffb1e6]Lv[0000ff]Lv[ffa8e0]Lv[ffa8e0]Lv[ffa8e0]Lv[ffa8e0]Lv[ff0000]Lv[ffa8e0]Lv[ffa8e0]Lv[ffa8e0]Lv[ff0000]Lv[ff0000]Lv[ffaee4]Lv[ffaee4]Lv[ff0000]Lv[ffb4e7]Lv[ff0000]Lv[ffb4e7]Lv[ffb9eb]Lv[ff0000]Lv[ff0000]Lv[ffb9eb]Lv[ffbfed]Lv[ffbfed]Lv[ffbfed]Lv[0000ff]Lv[ffc5f1]Lv[ffc5f1]Lv[ffc5f1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffd1f8]Lv[ffd1f8]Lv[ffd1f8]Lv[ffd1f8]Lv[ffd8fb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffdeff]Lv[ffdeff]Lv[ffdeff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe4ff]Lv[ffe4ff]Lv[ffe9ff]Lv[ff0000]Lv[ffe9ff]Lv[ffe9ff]Lv[ffefff]Lv[ff0000]Lv[ff0000]Lv[ffefff]Lv[fff5ff]Lv[ff0000]Lv[fff5ff]Lv[ff0000]Lv[fffbff]Lv[fffbff]Lv[ff0000]Lv[fffbff]Lv[fffbff]Lv[fffbff]Lv[fffbff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 17.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[0000ff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[fff9ff]Lv[fff9ff]Lv[fff9ff]Lv[fff9ff]Lv[fff0ff]Lv[fff0ff]Lv[fff0ff]Lv[fff0ff]Lv[ffe6ff]Lv[ffe6ff]Lv[ffe6ff]Lv[ffe6ff]Lv[ffddfc]Lv[ffddfc]Lv[ffddfc]Lv[ffddfc]Lv[ffd4f8]Lv[ffd4f8]Lv[0000ff]Lv[ffd4f8]Lv[ffcbf2]Lv[ffcbf2]Lv[00ff00]Lv[00ff00]Lv[ffc1ed]Lv[00ff00]Lv[00ff00]Lv[ffc1ed]Lv[ffb8e8]Lv[ffb8e8]Lv[ffb8e8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa6dd]Lv[ffa6dd]Lv[ffa6dd]Lv[0000ff]Lv[ffa6dd]Lv[ffa6dd]Lv[ffa6dd]Lv[ffa6dd]Lv[ff0000]Lv[ffabe1]Lv[ffabe1]Lv[ffabe1]Lv[ff0000]Lv[ff0000]Lv[ffb1e4]Lv[ffb1e4]Lv[ff0000]Lv[ffb7e8]Lv[ff0000]Lv[ffb7e8]Lv[ffbdea]Lv[ff0000]Lv[ff0000]Lv[ffbdea]Lv[ffc2ed]Lv[ffc2ed]Lv[ffc2ed]Lv[0000ff]Lv[ffc8f1]Lv[ffc8f1]Lv[ffc8f1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffd5f8]Lv[ffd5f8]Lv[ffd5f8]Lv[ffd5f8]Lv[ffdbfb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffe1ff]Lv[ffe1ff]Lv[ffe1ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe6ff]Lv[ffe6ff]Lv[ffecff]Lv[ff0000]Lv[ffecff]Lv[ffecff]Lv[fff2ff]Lv[ff0000]Lv[ff0000]Lv[fff2ff]Lv[fff8ff]Lv[ff0000]Lv[fff8ff]Lv[ff0000]Lv[fff8ff]Lv[fff8ff]Lv[ff0000]Lv[fff8ff]Lv[fffbff]Lv[fffbff]Lv[fffbff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 18.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[fffeff]Lv[fffeff]Lv[0000ff]Lv[fffeff]Lv[fff5ff]Lv[fff5ff]Lv[fff5ff]Lv[fff5ff]Lv[ffecff]Lv[ffecff]Lv[ffecff]Lv[ffecff]Lv[ffe3fe]Lv[ffe3fe]Lv[ffe3fe]Lv[ffe3fe]Lv[ffdaf8]Lv[ffdaf8]Lv[ffdaf8]Lv[ffdaf8]Lv[ffd0f4]Lv[ffd0f4]Lv[ffd0f4]Lv[ffd0f4]Lv[ffc7ee]Lv[ffc7ee]Lv[0000ff]Lv[ffc7ee]Lv[ffbee9]Lv[ffbee9]Lv[00ff00]Lv[00ff00]Lv[ffb5e4]Lv[00ff00]Lv[00ff00]Lv[ffb5e4]Lv[ffacdf]Lv[ffacdf]Lv[ffacdf]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa3da]Lv[ffa3da]Lv[ffa3da]Lv[0000ff]Lv[ffa9dd]Lv[ffa9dd]Lv[ffa9dd]Lv[ffa9dd]Lv[ff0000]Lv[ffaee0]Lv[ffaee0]Lv[ffaee0]Lv[ff0000]Lv[ff0000]Lv[ffb4e4]Lv[ffb4e4]Lv[ff0000]Lv[ffbae6]Lv[ff0000]Lv[ffbae6]Lv[ffbfe9]Lv[ff0000]Lv[ff0000]Lv[ffbfe9]Lv[ffc5ed]Lv[ffc5ed]Lv[ffc5ed]Lv[0000ff]Lv[ffcbf0]Lv[ffcbf0]Lv[ffcbf0]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffd7f7]Lv[ffd7f7]Lv[ffd7f7]Lv[ffd7f7]Lv[ffddfb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffe3fd]Lv[ffe3fd]Lv[ffe3fd]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe8ff]Lv[ffe8ff]Lv[ffeeff]Lv[ff0000]Lv[ffeeff]Lv[ffeeff]Lv[fff4ff]Lv[ff0000]Lv[ff0000]Lv[fff4ff]Lv[fff4ff]Lv[ff0000]Lv[fff4ff]Lv[ff0000]Lv[fff7ff]Lv[fff7ff]Lv[ff0000]Lv[fff7ff]Lv[fffbff]Lv[fffbff]Lv[fffbff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fffeff]Lv[fffeff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 19.
    "[ffffff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[fff9ff]Lv[00ff00]Lv[00ff00]Lv[fff9ff]Lv[fff0ff]Lv[fff0ff]Lv[0000ff]Lv[fff0ff]Lv[ffe7ff]Lv[ffe7ff]Lv[ffe7ff]Lv[ffe7ff]Lv[ffdef9]Lv[ffdef9]Lv[ffdef9]Lv[ffdef9]Lv[ffd5f4]Lv[ffd5f4]Lv[ffd5f4]Lv[ffd5f4]Lv[ffcdef]Lv[ffcdef]Lv[ffcdef]Lv[ffcdef]Lv[ffc4ea]Lv[ffc4ea]Lv[ffc4ea]Lv[ffc4ea]Lv[ffbbe5]Lv[ffbbe5]Lv[0000ff]Lv[ffbbe5]Lv[ffb2e0]Lv[ffb2e0]Lv[00ff00]Lv[00ff00]Lv[ffa9db]Lv[00ff00]Lv[00ff00]Lv[ffa9db]Lv[ffa0d5]Lv[ffa0d5]Lv[ffa0d5]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa5d9]Lv[ffa5d9]Lv[ffa5d9]Lv[0000ff]Lv[ffabdc]Lv[ffabdc]Lv[ffabdc]Lv[ffabdc]Lv[ff0000]Lv[ffb1e0]Lv[ffb1e0]Lv[ffb1e0]Lv[ff0000]Lv[ff0000]Lv[ffb6e2]Lv[ffb6e2]Lv[ff0000]Lv[ffbce5]Lv[ff0000]Lv[ffbce5]Lv[ffc1e8]Lv[ff0000]Lv[ff0000]Lv[ffc1e8]Lv[ffc7ec]Lv[ffc7ec]Lv[ffc7ec]Lv[0000ff]Lv[ffceef]Lv[ffceef]Lv[ffceef]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffd9f6]Lv[ffd9f6]Lv[ffd9f6]Lv[ffd9f6]Lv[ffdef8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffe4fb]Lv[ffe4fb]Lv[ffe4fb]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffeaff]Lv[ffeaff]Lv[ffefff]Lv[ff0000]Lv[ffefff]Lv[ffefff]Lv[ffefff]Lv[ff0000]Lv[ff0000]Lv[ffefff]Lv[fff3ff]Lv[ff0000]Lv[fff3ff]Lv[ff0000]Lv[fff6ff]Lv[fff6ff]Lv[ff0000]Lv[fff6ff]Lv[fff9ff]Lv[fff9ff]Lv[fff9ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fffdff]Lv[fffdff]Lv[ffffff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv",
    // Frame 20.
    "[fff4ff]Lv[fff4ff]Lv[00ff00]Lv[00ff00]Lv[ffebfe]Lv[00ff00]Lv[00ff00]Lv[ffebfe]Lv[ffe2f9]Lv[ffe2f9]Lv[0000ff]Lv[ffe2f9]Lv[ffdaf4]Lv[ffdaf4]Lv[ffdaf4]Lv[ffdaf4]Lv[ffd1ee]Lv[ffd1ee]Lv[ffd1ee]Lv[ffd1ee]Lv[ffc8ea]Lv[ffc8ea]Lv[ffc8ea]Lv[ffc8ea]Lv[ffbfe5]Lv[ffbfe5]Lv[ffbfe5]Lv[ffbfe5]Lv[ffb7e0]Lv[ffb7e0]Lv[ffb7e0]Lv[ffb7e0]Lv[ffaedb]Lv[ffaedb]Lv[0000ff]Lv[ffaedb]Lv[ffa5d6]Lv[ffa5d6]Lv[00ff00]Lv[00ff00]Lv[ff9cd1]Lv[00ff00]Lv[00ff00]Lv[ff9cd1]Lv[ff9cd1]Lv[ff9cd1]Lv[ff9cd1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa7d7]Lv[ffa7d7]Lv[ffa7d7]Lv[0000ff]Lv[ffaddb]Lv[ffaddb]Lv[ffaddb]Lv[ffaddb]Lv[ff0000]Lv[ffb2dd]Lv[ffb2dd]Lv[ffb2dd]Lv[ff0000]Lv[ff0000]Lv[ffb8e0]Lv[ffb8e0]Lv[ff0000]Lv[ffbde4]Lv[ff0000]Lv[ffbde4]Lv[ffc3e7]Lv[ff0000]Lv[ff0000]Lv[ffc3e7]Lv[ffc9ea]Lv[ffc9ea]Lv[ffc9ea]Lv[0000ff]Lv[ffcfed]Lv[ffcfed]Lv[ffcfed]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffdaf3]Lv[ffdaf3]Lv[ffdaf3]Lv[ffdaf3]Lv[ffdff6]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffe5f9]Lv[ffe5f9]Lv[ffe5f9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffeafd]Lv[ffeafd]Lv[ffeafd]Lv[ff0000]Lv[ffeafd]Lv[ffeafd]Lv[ffedff]Lv[ff0000]Lv[ff0000]Lv[ffedff]Lv[fff1ff]Lv[ff0000]Lv[fff1ff]Lv[ff0000]Lv[fff4ff]Lv[fff4ff]Lv[ff0000]Lv[fff4ff]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fffbff]Lv[fffbff]Lv[fffeff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv",
    // Frame 21.
    "[ffe6f8]Lv[ffe6f8]Lv[00ff00]Lv[00ff00]Lv[ffddf4]Lv[00ff00]Lv[00ff00]Lv[ffddf4]Lv[ffd5ee]Lv[ffd5ee]Lv[0000ff]Lv[ffd5ee]Lv[ffcce9]Lv[ffcce9]Lv[ffcce9]Lv[ffcce9]Lv[ffc4e5]Lv[ffc4e5]Lv[ffc4e5]Lv[ffc4e5]Lv[ffbbdf]Lv[ffbbdf]Lv[ffbbdf]Lv[ffbbdf]Lv[ffb2db]Lv[ffb2db]Lv[ffb2db]Lv[ffb2db]Lv[ffaad6]Lv[ffaad6]Lv[ffaad6]Lv[ffaad6]Lv[ffa1d1]Lv[ffa1d1]Lv[0000ff]Lv[ffa1d1]Lv[ff99cc]Lv[ff99cc]Lv[00ff00]Lv[00ff00]Lv[ff99cc]Lv[00ff00]Lv[00ff00]Lv[ff99cc]Lv[ff9ecf]Lv[ff9ecf]Lv[ff9ecf]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffa9d6]Lv[ffa9d6]Lv[ffa9d6]Lv[0000ff]Lv[ffaed8]Lv[ffaed8]Lv[ffaed8]Lv[ffaed8]Lv[ff0000]Lv[ffb3db]Lv[ffb3db]Lv[ffb3db]Lv[ff0000]Lv[ff0000]Lv[ffb9de]Lv[ffb9de]Lv[ff0000]Lv[ffbee1]Lv[ff0000]Lv[ffbee1]Lv[ffc5e5]Lv[ff0000]Lv[ff0000]Lv[ffc5e5]Lv[ffcae8]Lv[ffcae8]Lv[ffcae8]Lv[0000ff]Lv[ffcfeb]Lv[ffcfeb]Lv[ffcfeb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffdaf0]Lv[ffdaf0]Lv[ffdaf0]Lv[ffdaf0]Lv[ffdff4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffe5f7]Lv[ffe5f7]Lv[ffe5f7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe5f7]Lv[ffe5f7]Lv[ffe8f9]Lv[ff0000]Lv[ffe8f9]Lv[ffe8f9]Lv[ffebfa]Lv[ff0000]Lv[ff0000]Lv[ffebfa]Lv[ffeefc]Lv[ff0000]Lv[ffeefc]Lv[ff0000]Lv[fff1fe]Lv[fff1fe]Lv[ff0000]Lv[fff1fe]Lv[fff5ff]Lv[fff5ff]Lv[fff5ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fff8ff]Lv[fff8ff]Lv[fffaff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[fff7ff]Lv[fff7ff]Lv[fff7ff]Lv[00ff00]Lv[ffeefd]Lv[ffeefd]Lv[ffeefd]Lv[ffeefd]Lv",
    // Frame 22.
    "[ffd8ed]Lv[ffd8ed]Lv[00ff00]Lv[00ff00]Lv[ffcfe8]Lv[00ff00]Lv[00ff00]Lv[ffcfe8]Lv[ffc7e3]Lv[ffc7e3]Lv[0000ff]Lv[ffc7e3]Lv[ffbfdf]Lv[ffbfdf]Lv[ffbfdf]Lv[ffbfdf]Lv[ffb6da]Lv[ffb6da]Lv[ffb6da]Lv[ffb6da]Lv[ffaed6]Lv[ffaed6]Lv[ffaed6]Lv[ffaed6]Lv[ffa6d0]Lv[ffa6d0]Lv[ffa6d0]Lv[ffa6d0]Lv[ff9dcc]Lv[ff9dcc]Lv[ff9dcc]Lv[ff9dcc]Lv[ff95c7]Lv[ff95c7]Lv[0000ff]Lv[ff95c7]Lv[ff95c7]Lv[ff95c7]Lv[00ff00]Lv[00ff00]Lv[ff9aca]Lv[00ff00]Lv[00ff00]Lv[ff9aca]Lv[ff9fcd]Lv[ff9fcd]Lv[ff9fcd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffaad2]Lv[ffaad2]Lv[ffaad2]Lv[0000ff]Lv[ffafd6]Lv[ffafd6]Lv[ffafd6]Lv[ffafd6]Lv[ff0000]Lv[ffb4d9]Lv[ffb4d9]Lv[ffb4d9]Lv[ff0000]Lv[ff0000]Lv[ffb9dc]Lv[ffb9dc]Lv[ff0000]Lv[ffc0df]Lv[ff0000]Lv[ffc0df]Lv[ffc5e2]Lv[ff0000]Lv[ff0000]Lv[ffc5e2]Lv[ffcae5]Lv[ffcae5]Lv[ffcae5]Lv[0000ff]Lv[ffcfe7]Lv[ffcfe7]Lv[ffcfe7]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffdaed]Lv[ffdaed]Lv[ffdaed]Lv[ffdaed]Lv[ffdff1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffdff1]Lv[ffdff1]Lv[ffdff1]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe2f3]Lv[ffe2f3]Lv[ffe5f4]Lv[ff0000]Lv[ffe5f4]Lv[ffe5f4]Lv[ffe8f6]Lv[ff0000]Lv[ff0000]Lv[ffe8f6]Lv[ffebf8]Lv[ff0000]Lv[ffebf8]Lv[ff0000]Lv[ffeffa]Lv[ffeffa]Lv[ff0000]Lv[ffeffa]Lv[fff2fb]Lv[fff2fb]Lv[fff2fb]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fff4fd]Lv[fff4fd]Lv[fff7ff]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fffaff]Lv[fffaff]Lv[fffaff]Lv[fffaff]Lv[fffdff]Lv[fffdff]Lv[fffdff]Lv[00ff00]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[fff9ff]Lv[fff9ff]Lv[fff9ff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fff1fb]Lv[ffe8f7]Lv[ffe8f7]Lv[ffe8f7]Lv[00ff00]Lv[ffe0f2]Lv[ffe0f2]Lv[ffe0f2]Lv[ffe0f2]Lv",
    // Frame 23.
    "[ffcae2]Lv[ffcae2]Lv[00ff00]Lv[00ff00]Lv[ffc2dd]Lv[00ff00]Lv[00ff00]Lv[ffc2dd]Lv[ffbad9]Lv[ffbad9]Lv[0000ff]Lv[ffbad9]Lv[ffb1d4]Lv[ffb1d4]Lv[ffb1d4]Lv[ffb1d4]Lv[ffa9d0]Lv[ffa9d0]Lv[ffa9d0]Lv[ffa9d0]Lv[ffa1cb]Lv[ffa1cb]Lv[ffa1cb]Lv[ffa1cb]Lv[ff99c7]Lv[ff99c7]Lv[ff99c7]Lv[ff99c7]Lv[ff91c2]Lv[ff91c2]Lv[ff91c2]Lv[ff91c2]Lv[ff91c2]Lv[ff91c2]Lv[0000ff]Lv[ff91c2]Lv[ff96c5]Lv[ff96c5]Lv[00ff00]Lv[00ff00]Lv[ff9bc8]Lv[00ff00]Lv[00ff00]Lv[ff9bc8]Lv[ffa0cb]Lv[ffa0cb]Lv[ffa0cb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffaad0]Lv[ffaad0]Lv[ffaad0]Lv[0000ff]Lv[ffafd3]Lv[ffafd3]Lv[ffafd3]Lv[ffafd3]Lv[ff0000]Lv[ffb4d6]Lv[ffb4d6]Lv[ffb4d6]Lv[ff0000]Lv[ff0000]Lv[ffbbd9]Lv[ffbbd9]Lv[ff0000]Lv[ffc0dc]Lv[ff0000]Lv[ffc0dc]Lv[ffc5df]Lv[ff0000]Lv[ff0000]Lv[ffc5df]Lv[ffcae1]Lv[ffcae1]Lv[ffcae1]Lv[0000ff]Lv[ffcfe4]Lv[ffcfe4]Lv[ffcfe4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffd9ea]Lv[ffd9ea]Lv[ffd9ea]Lv[ffd9ea]Lv[ffd9ea]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ffdcec]Lv[ffdcec]Lv[ffdcec]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffdfed]Lv[ffdfed]Lv[ffe2ef]Lv[ff0000]Lv[ffe2ef]Lv[ffe2ef]Lv[ffe5f1]Lv[ff0000]Lv[ff0000]Lv[ffe5f1]Lv[ffe8f3]Lv[ff0000]Lv[ffe8f3]Lv[ff0000]Lv[ffebf4]Lv[ffebf4]Lv[ff0000]Lv[ffebf4]Lv[ffedf6]Lv[ffedf6]Lv[ffedf6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fff0f8]Lv[fff0f8]Lv[fff3f9]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fff6fb]Lv[fff6fb]Lv[fff6fb]Lv[fff6fb]Lv[fff9fd]Lv[fff9fd]Lv[fff9fd]Lv[00ff00]Lv[fffcff]Lv[fffcff]Lv[fffcff]Lv[fffcff]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffffff]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[ffffff]Lv[ffffff]Lv[ff0000]Lv[ff0000]Lv[fffafd]Lv[fffafd]Lv[fffafd]Lv[ff0000]Lv[fff2f9]Lv[fff2f9]Lv[fff2f9]Lv[ff0000]Lv[ff0000]Lv[ffeaf4]Lv[ffeaf4]Lv[ffeaf4]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ffe2f0]Lv[ffdaeb]Lv[ffdaeb]Lv[ffdaeb]Lv[00ff00]Lv[ffd2e7]Lv[ffd2e7]Lv[ffd2e7]Lv[ffd2e7]Lv",
    // Frame 24.
    "[fbbcd7]Lv[fbbcd7]Lv[00ff00]Lv[00ff00]Lv[fbb4d3]Lv[00ff00]Lv[00ff00]Lv[fbb4d3]Lv[fbadce]Lv[fbadce]Lv[0000ff]Lv[fbadce]Lv[fba5ca]Lv[fba5ca]Lv[fba5ca]Lv[fba5ca]Lv[fb9dc5]Lv[fb9dc5]Lv[fb9dc5]Lv[fb9dc5]Lv[fb95c1]Lv[fb95c1]Lv[fb95c1]Lv[fb95c1]Lv[fb8dbc]Lv[fb8dbc]Lv[fb8dbc]Lv[fb8dbc]Lv[fb8dbc]Lv[fb8dbc]Lv[fb8dbc]Lv[fb8dbc]Lv[fb92bf]Lv[fb92bf]Lv[0000ff]Lv[fb92bf]Lv[fb97c2]Lv[fb97c2]Lv[00ff00]Lv[00ff00]Lv[fb9cc5]Lv[00ff00]Lv[00ff00]Lv[fb9cc5]Lv[fba1c7]Lv[fba1c7]Lv[fba1c7]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fbabcd]Lv[fbabcd]Lv[fbabcd]Lv[0000ff]Lv[fbb0d0]Lv[fbb0d0]Lv[fbb0d0]Lv[fbb0d0]Lv[ff0000]Lv[fbb5d3]Lv[fbb5d3]Lv[fbb5d3]Lv[ff0000]Lv[ff0000]Lv[fbbad6]Lv[fbbad6]Lv[ff0000]Lv[fbbfd9]Lv[ff0000]Lv[fbbfd9]Lv[fbc4db]Lv[ff0000]Lv[ff0000]Lv[fbc4db]Lv[fbc9de]Lv[fbc9de]Lv[fbc9de]Lv[0000ff]Lv[fbcee1]Lv[fbcee1]Lv[fbcee1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fbd3e4]Lv[fbd3e4]Lv[fbd3e4]Lv[fbd3e4]Lv[fbd6e6]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fbd9e7]Lv[fbd9e7]Lv[fbd9e7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fbdce9]Lv[fbdce9]Lv[fbdfeb]Lv[ff0000]Lv[fbdfeb]Lv[fbdfeb]Lv[fbe2ed]Lv[ff0000]Lv[ff0000]Lv[fbe2ed]Lv[fbe5ee]Lv[ff0000]Lv[fbe5ee]Lv[ff0000]Lv[fbe7f0]Lv[fbe7f0]Lv[ff0000]Lv[fbe7f0]Lv[fbeaf2]Lv[fbeaf2]Lv[fbeaf2]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fbedf3]Lv[fbedf3]Lv[fbf0f5]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[fbf3f7]Lv[fbf3f7]Lv[fbf3f7]Lv[fbf3f7]Lv[fbf6f8]Lv[fbf6f8]Lv[fbf6f8]Lv[00ff00]Lv[fbf8f9]Lv[fbf8f9]Lv[fbf8f9]Lv[fbf8f9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fbfbfb]Lv[fbfbfb]Lv[fbfbfb]Lv[ff0000]Lv[ff0000]Lv[fbf4f7]Lv[fbf4f7]Lv[ff0000]Lv[ff0000]Lv[fbecf3]Lv[fbecf3]Lv[fbecf3]Lv[ff0000]Lv[fbe4ee]Lv[fbe4ee]Lv[fbe4ee]Lv[ff0000]Lv[ff0000]Lv[fbdcea]Lv[fbdcea]Lv[fbdcea]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[fbd4e5]Lv[fbcce1]Lv[fbcce1]Lv[fbcce1]Lv[00ff00]Lv[fbc4dc]Lv[fbc4dc]Lv[fbc4dc]Lv[fbc4dc]Lv",
    // Frame 25.
    "[f4afcd]Lv[f4afcd]Lv[00ff00]Lv[00ff00]Lv[f4a8c8]Lv[00ff00]Lv[00ff00]Lv[f4a8c8]Lv[f4a0c4]Lv[f4a0c4]Lv[0000ff]Lv[f4a0c4]Lv[f498c0]Lv[f498c0]Lv[f498c0]Lv[f498c0]Lv[f491bc]Lv[f491bc]Lv[f491bc]Lv[f491bc]Lv[f489b7]Lv[f489b7]Lv[f489b7]Lv[f489b7]Lv[f489b7]Lv[f489b7]Lv[f489b7]Lv[f489b7]Lv[f48eba]Lv[f48eba]Lv[f48eba]Lv[f48eba]Lv[f493bd]Lv[f493bd]Lv[0000ff]Lv[f493bd]Lv[f497c0]Lv[f497c0]Lv[00ff00]Lv[00ff00]Lv[f49cc2]Lv[00ff00]Lv[00ff00]Lv[f49cc2]Lv[f4a1c4]Lv[f4a1c4]Lv[f4a1c4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f4abca]Lv[f4abca]Lv[f4abca]Lv[0000ff]Lv[f4b0cd]Lv[f4b0cd]Lv[f4b0cd]Lv[f4b0cd]Lv[ff0000]Lv[f4b5d0]Lv[f4b5d0]Lv[f4b5d0]Lv[ff0000]Lv[ff0000]Lv[f4bad3]Lv[f4bad3]Lv[ff0000]Lv[f4bfd5]Lv[ff0000]Lv[f4bfd5]Lv[f4c4d8]Lv[ff0000]Lv[ff0000]Lv[f4c4d8]Lv[f4c8db]Lv[f4c8db]Lv[f4c8db]Lv[0000ff]Lv[f4cddd]Lv[f4cddd]Lv[f4cddd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f4d0df]Lv[f4d0df]Lv[f4d0df]Lv[f4d0df]Lv[f4d3e0]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f4d6e2]Lv[f4d6e2]Lv[f4d6e2]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f4d9e4]Lv[f4d9e4]Lv[f4dbe6]Lv[ff0000]Lv[f4dbe6]Lv[f4dbe6]Lv[f4dee7]Lv[ff0000]Lv[ff0000]Lv[f4dee7]Lv[f4e0e9]Lv[ff0000]Lv[f4e0e9]Lv[ff0000]Lv[f4e3eb]Lv[f4e3eb]Lv[ff0000]Lv[f4e3eb]Lv[f4e6ec]Lv[f4e6ec]Lv[f4e6ec]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f4e9ee]Lv[f4e9ee]Lv[f4ecf0]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f4eff2]Lv[f4eff2]Lv[f4eff2]Lv[f4eff2]Lv[f4f2f2]Lv[f4f2f2]Lv[f4f2f2]Lv[00ff00]Lv[f4f4f4]Lv[f4f4f4]Lv[f4f4f4]Lv[f4f4f4]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f4f4f4]Lv[f4edf0]Lv[f4edf0]Lv[ff0000]Lv[ff0000]Lv[f4e5ec]Lv[f4e5ec]Lv[ff0000]Lv[ff0000]Lv[f4dde7]Lv[f4dde7]Lv[f4dde7]Lv[ff0000]Lv[f4d6e3]Lv[f4d6e3]Lv[f4d6e3]Lv[ff0000]Lv[ff0000]Lv[f4cede]Lv[f4cede]Lv[f4cede]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f4c6db]Lv[f4bfd6]Lv[f4bfd6]Lv[f4bfd6]Lv[00ff00]Lv[f4b7d1]Lv[f4b7d1]Lv[f4b7d1]Lv[f4b7d1]Lv",
    // Frame 26.
    "[eea3c3]Lv[eea3c3]Lv[00ff00]Lv[00ff00]Lv[ee9cbf]Lv[00ff00]Lv[00ff00]Lv[ee9cbf]Lv[ee94ba]Lv[ee94ba]Lv[0000ff]Lv[ee94ba]Lv[ee8db7]Lv[ee8db7]Lv[ee8db7]Lv[ee8db7]Lv[ee85b2]Lv[ee85b2]Lv[ee85b2]Lv[ee85b2]Lv[ee85b2]Lv[ee85b2]Lv[ee85b2]Lv[ee85b2]Lv[ee8ab5]Lv[ee8ab5]Lv[ee8ab5]Lv[ee8ab5]Lv[ee8fb8]Lv[ee8fb8]Lv[ee8fb8]Lv[ee8fb8]Lv[ee93ba]Lv[ee93ba]Lv[0000ff]Lv[ee93ba]Lv[ee98bc]Lv[ee98bc]Lv[00ff00]Lv[00ff00]Lv[ee9dbf]Lv[00ff00]Lv[00ff00]Lv[ee9dbf]Lv[eea1c2]Lv[eea1c2]Lv[eea1c2]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[eeabc7]Lv[eeabc7]Lv[eeabc7]Lv[0000ff]Lv[eeb0ca]Lv[eeb0ca]Lv[eeb0ca]Lv[eeb0ca]Lv[ff0000]Lv[eeb5cd]Lv[eeb5cd]Lv[eeb5cd]Lv[ff0000]Lv[ff0000]Lv[eeb9cf]Lv[eeb9cf]Lv[ff0000]Lv[eebed2]Lv[ff0000]Lv[eebed2]Lv[eec3d4]Lv[ff0000]Lv[ff0000]Lv[eec3d4]Lv[eec7d7]Lv[eec7d7]Lv[eec7d7]Lv[0000ff]Lv[eec7d7]Lv[eec7d7]Lv[eec7d7]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[eecdda]Lv[eecdda]Lv[eecdda]Lv[eecdda]Lv[eed0dc]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[eed3de]Lv[eed3de]Lv[eed3de]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[eed5e0]Lv[eed5e0]Lv[eed8e1]Lv[ff0000]Lv[eed8e1]Lv[eed8e1]Lv[eedae2]Lv[ff0000]Lv[ff0000]Lv[eedae2]Lv[eedde4]Lv[ff0000]Lv[eedde4]Lv[ff0000]Lv[eee0e5]Lv[eee0e5]Lv[ff0000]Lv[eee0e5]Lv[eee2e7]Lv[eee2e7]Lv[eee2e7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[eee5e9]Lv[eee5e9]Lv[eee8eb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[eeebec]Lv[eeebec]Lv[eeebec]Lv[eeebec]Lv[eeeeee]Lv[eeeeee]Lv[eeeeee]Lv[00ff00]Lv[eeeeee]Lv[eeeeee]Lv[eeeeee]Lv[eeeeee]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[eee6e9]Lv[eedfe5]Lv[eedfe5]Lv[ff0000]Lv[ff0000]Lv[eed7e1]Lv[eed7e1]Lv[ff0000]Lv[ff0000]Lv[eed0dd]Lv[eed0dd]Lv[eed0dd]Lv[ff0000]Lv[eec8d8]Lv[eec8d8]Lv[eec8d8]Lv[ff0000]Lv[ff0000]Lv[eec1d4]Lv[eec1d4]Lv[eec1d4]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[eeb9d0]Lv[eeb2cb]Lv[eeb2cb]Lv[eeb2cb]Lv[00ff00]Lv[eeaac7]Lv[eeaac7]Lv[eeaac7]Lv[eeaac7]Lv",
    // Frame 27.
    "[e797ba]Lv[e797ba]Lv[00ff00]Lv[00ff00]Lv[e790b5]Lv[00ff00]Lv[00ff00]Lv[e790b5]Lv[e789b2]Lv[e789b2]Lv[0000ff]Lv[e789b2]Lv[e782ad]Lv[e782ad]Lv[e782ad]Lv[e782ad]Lv[e782ad]Lv[e782ad]Lv[e782ad]Lv[e782ad]Lv[e786b0]Lv[e786b0]Lv[e786b0]Lv[e786b0]Lv[e78bb3]Lv[e78bb3]Lv[e78bb3]Lv[e78bb3]Lv[e78fb5]Lv[e78fb5]Lv[e78fb5]Lv[e78fb5]Lv[e794b7]Lv[e794b7]Lv[0000ff]Lv[e794b7]Lv[e798ba]Lv[e798ba]Lv[00ff00]Lv[00ff00]Lv[e79dbc]Lv[00ff00]Lv[00ff00]Lv[e79dbc]Lv[e7a1bf]Lv[e7a1bf]Lv[e7a1bf]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e7abc5]Lv[e7abc5]Lv[e7abc5]Lv[0000ff]Lv[e7b0c7]Lv[e7b0c7]Lv[e7b0c7]Lv[e7b0c7]Lv[ff0000]Lv[e7b4c9]Lv[e7b4c9]Lv[e7b4c9]Lv[ff0000]Lv[ff0000]Lv[e7b9cc]Lv[e7b9cc]Lv[ff0000]Lv[e7bdcf]Lv[ff0000]Lv[e7bdcf]Lv[e7c2d1]Lv[ff0000]Lv[ff0000]Lv[e7c2d1]Lv[e7c2d1]Lv[e7c2d1]Lv[e7c2d1]Lv[0000ff]Lv[e7c5d3]Lv[e7c5d3]Lv[e7c5d3]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e7cad6]Lv[e7cad6]Lv[e7cad6]Lv[e7cad6]Lv[e7cdd8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e7cfd9]Lv[e7cfd9]Lv[e7cfd9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e7d2da]Lv[e7d2da]Lv[e7d4dc]Lv[ff0000]Lv[e7d4dc]Lv[e7d4dc]Lv[e7d7de]Lv[ff0000]Lv[ff0000]Lv[e7d7de]Lv[e7d9df]Lv[ff0000]Lv[e7d9df]Lv[ff0000]Lv[e7dce1]Lv[e7dce1]Lv[ff0000]Lv[e7dce1]Lv[e7dfe3]Lv[e7dfe3]Lv[e7dfe3]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e7e2e4]Lv[e7e2e4]Lv[e7e4e5]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e7e7e7]Lv[e7e7e7]Lv[e7e7e7]Lv[e7e7e7]Lv[e7e7e7]Lv[e7e7e7]Lv[e7e7e7]Lv[00ff00]Lv[e7e0e3]Lv[e7e0e3]Lv[e7e0e3]Lv[e7e0e3]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e7d9df]Lv[e7d1da]Lv[e7d1da]Lv[ff0000]Lv[ff0000]Lv[e7cad7]Lv[e7cad7]Lv[ff0000]Lv[ff0000]Lv[e7c3d2]Lv[e7c3d2]Lv[e7c3d2]Lv[ff0000]Lv[e7bccf]Lv[e7bccf]Lv[e7bccf]Lv[ff0000]Lv[ff0000]Lv[e7b4ca]Lv[e7b4ca]Lv[e7b4ca]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e7adc6]Lv[e7a6c2]Lv[e7a6c2]Lv[e7a6c2]Lv[00ff00]Lv[e79fbd]Lv[e79fbd]Lv[e79fbd]Lv[e79fbd]Lv",
    // Frame 28.
    "[e18cb0]Lv[e18cb0]Lv[00ff00]Lv[00ff00]Lv[e185ad]Lv[00ff00]Lv[00ff00]Lv[e185ad]Lv[e17ea9]Lv[e17ea9]Lv[0000ff]Lv[e17ea9]Lv[e17ea9]Lv[e17ea9]Lv[e17ea9]Lv[e17ea9]Lv[e183ab]Lv[e183ab]Lv[e183ab]Lv[e183ab]Lv[e187ae]Lv[e187ae]Lv[e187ae]Lv[e187ae]Lv[e18bb0]Lv[e18bb0]Lv[e18bb0]Lv[e18bb0]Lv[e190b2]Lv[e190b2]Lv[e190b2]Lv[e190b2]Lv[e194b5]Lv[e194b5]Lv[0000ff]Lv[e194b5]Lv[e199b8]Lv[e199b8]Lv[00ff00]Lv[00ff00]Lv[e19dba]Lv[00ff00]Lv[00ff00]Lv[e19dba]Lv[e1a2bd]Lv[e1a2bd]Lv[e1a2bd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e1abc2]Lv[e1abc2]Lv[e1abc2]Lv[0000ff]Lv[e1b0c4]Lv[e1b0c4]Lv[e1b0c4]Lv[e1b0c4]Lv[ff0000]Lv[e1b4c7]Lv[e1b4c7]Lv[e1b4c7]Lv[ff0000]Lv[ff0000]Lv[e1b8c9]Lv[e1b8c9]Lv[ff0000]Lv[e1bdcc]Lv[ff0000]Lv[e1bdcc]Lv[e1bdcc]Lv[ff0000]Lv[ff0000]Lv[e1bdcc]Lv[e1bfce]Lv[e1bfce]Lv[e1bfce]Lv[0000ff]Lv[e1c2ce]Lv[e1c2ce]Lv[e1c2ce]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e1c7d2]Lv[e1c7d2]Lv[e1c7d2]Lv[e1c7d2]Lv[e1cad4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e1cdd5]Lv[e1cdd5]Lv[e1cdd5]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e1ced6]Lv[e1ced6]Lv[e1d1d8]Lv[ff0000]Lv[e1d1d8]Lv[e1d1d8]Lv[e1d4d9]Lv[ff0000]Lv[ff0000]Lv[e1d4d9]Lv[e1d6db]Lv[ff0000]Lv[e1d6db]Lv[ff0000]Lv[e1d9dd]Lv[e1d9dd]Lv[ff0000]Lv[e1d9dd]Lv[e1dcde]Lv[e1dcde]Lv[e1dcde]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e1dedf]Lv[e1dedf]Lv[e1e1e1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e1e1e1]Lv[e1e1e1]Lv[e1e1e1]Lv[e1e1e1]Lv[e1dadd]Lv[e1dadd]Lv[e1dadd]Lv[00ff00]Lv[e1d3d9]Lv[e1d3d9]Lv[e1d3d9]Lv[e1d3d9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e1ccd5]Lv[e1c5d1]Lv[e1c5d1]Lv[ff0000]Lv[ff0000]Lv[e1becd]Lv[e1becd]Lv[ff0000]Lv[ff0000]Lv[e1b7c9]Lv[e1b7c9]Lv[e1b7c9]Lv[ff0000]Lv[e1b0c5]Lv[e1b0c5]Lv[e1b0c5]Lv[ff0000]Lv[ff0000]Lv[e1a9c0]Lv[e1a9c0]Lv[e1a9c0]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e1a1bd]Lv[e19ab8]Lv[e19ab8]Lv[e19ab8]Lv[00ff00]Lv[e193b5]Lv[e193b5]Lv[e193b5]Lv[e193b5]Lv",
    // Frame 29.
    "[dc82a9]Lv[dc82a9]Lv[00ff00]Lv[00ff00]Lv[dc7ba4]Lv[00ff00]Lv[00ff00]Lv[dc7ba4]Lv[dc7ba4]Lv[dc7ba4]Lv[0000ff]Lv[dc7ba4]Lv[dc7fa7]Lv[dc7fa7]Lv[dc7fa7]Lv[dc7fa7]Lv[dc84aa]Lv[dc84aa]Lv[dc84aa]Lv[dc84aa]Lv[dc88ac]Lv[dc88ac]Lv[dc88ac]Lv[dc88ac]Lv[dc8cae]Lv[dc8cae]Lv[dc8cae]Lv[dc8cae]Lv[dc91b1]Lv[dc91b1]Lv[dc91b1]Lv[dc91b1]Lv[dc95b3]Lv[dc95b3]Lv[0000ff]Lv[dc95b3]Lv[dc99b6]Lv[dc99b6]Lv[00ff00]Lv[00ff00]Lv[dc9eb8]Lv[00ff00]Lv[00ff00]Lv[dc9eb8]Lv[dca3bb]Lv[dca3bb]Lv[dca3bb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[dcabbf]Lv[dcabbf]Lv[dcabbf]Lv[0000ff]Lv[dcb0c2]Lv[dcb0c2]Lv[dcb0c2]Lv[dcb0c2]Lv[ff0000]Lv[dcb4c4]Lv[dcb4c4]Lv[dcb4c4]Lv[ff0000]Lv[ff0000]Lv[dcb8c7]Lv[dcb8c7]Lv[ff0000]Lv[dcb8c7]Lv[ff0000]Lv[dcb8c7]Lv[dcbbc9]Lv[ff0000]Lv[ff0000]Lv[dcbbc9]Lv[dcbdc9]Lv[dcbdc9]Lv[dcbdc9]Lv[0000ff]Lv[dcc0cb]Lv[dcc0cb]Lv[dcc0cb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[dcc5cf]Lv[dcc5cf]Lv[dcc5cf]Lv[dcc5cf]Lv[dcc8d0]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[dcc9d1]Lv[dcc9d1]Lv[dcc9d1]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[dcccd3]Lv[dcccd3]Lv[dccfd4]Lv[ff0000]Lv[dccfd4]Lv[dccfd4]Lv[dcd1d6]Lv[ff0000]Lv[ff0000]Lv[dcd1d6]Lv[dcd4d7]Lv[ff0000]Lv[dcd4d7]Lv[ff0000]Lv[dcd6d9]Lv[dcd6d9]Lv[ff0000]Lv[dcd6d9]Lv[dcd9da]Lv[dcd9da]Lv[dcd9da]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[dcdcdc]Lv[dcdcdc]Lv[dcdcdc]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[dcd5d7]Lv[dcd5d7]Lv[dcd5d7]Lv[dcd5d7]Lv[dcced4]Lv[dcced4]Lv[dcced4]Lv[00ff00]Lv[dcc7d0]Lv[dcc7d0]Lv[dcc7d0]Lv[dcc7d0]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[dcc0cc]Lv[dcb9c8]Lv[dcb9c8]Lv[ff0000]Lv[ff0000]Lv[dcb2c4]Lv[dcb2c4]Lv[ff0000]Lv[ff0000]Lv[dcabc0]Lv[dcabc0]Lv[dcabc0]Lv[ff0000]Lv[dca4bc]Lv[dca4bc]Lv[dca4bc]Lv[ff0000]Lv[ff0000]Lv[dc9eb8]Lv[dc9eb8]Lv[dc9eb8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[dc97b4]Lv[dc90b1]Lv[dc90b1]Lv[dc90b1]Lv[00ff00]Lv[dc89ac]Lv[dc89ac]Lv[dc89ac]Lv[dc89ac]Lv",
    // Frame 30.
    "[d778a1]Lv[d778a1]Lv[00ff00]Lv[00ff00]Lv[d778a1]Lv[00ff00]Lv[00ff00]Lv[d778a1]Lv[d77da3]Lv[d77da3]Lv[0000ff]Lv[d77da3]Lv[d781a6]Lv[d781a6]Lv[d781a6]Lv[d781a6]Lv[d785a8]Lv[d785a8]Lv[d785a8]Lv[d785a8]Lv[d789aa]Lv[d789aa]Lv[d789aa]Lv[d789aa]Lv[d78ead]Lv[d78ead]Lv[d78ead]Lv[d78ead]Lv[d792af]Lv[d792af]Lv[d792af]Lv[d792af]Lv[d796b2]Lv[d796b2]Lv[0000ff]Lv[d796b2]Lv[d79bb4]Lv[d79bb4]Lv[00ff00]Lv[00ff00]Lv[d79fb7]Lv[00ff00]Lv[00ff00]Lv[d79fb7]Lv[d7a3b9]Lv[d7a3b9]Lv[d7a3b9]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d7acbe]Lv[d7acbe]Lv[d7acbe]Lv[0000ff]Lv[d7b0c0]Lv[d7b0c0]Lv[d7b0c0]Lv[d7b0c0]Lv[ff0000]Lv[d7b4c3]Lv[d7b4c3]Lv[d7b4c3]Lv[ff0000]Lv[ff0000]Lv[d7b4c3]Lv[d7b4c3]Lv[ff0000]Lv[d7b7c4]Lv[ff0000]Lv[d7b7c4]Lv[d7b9c5]Lv[ff0000]Lv[ff0000]Lv[d7b9c5]Lv[d7bcc7]Lv[d7bcc7]Lv[d7bcc7]Lv[0000ff]Lv[d7bec8]Lv[d7bec8]Lv[d7bec8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d7c3cb]Lv[d7c3cb]Lv[d7c3cb]Lv[d7c3cb]Lv[d7c5cd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d7c8ce]Lv[d7c8ce]Lv[d7c8ce]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d7cacf]Lv[d7cacf]Lv[d7cdd1]Lv[ff0000]Lv[d7cdd1]Lv[d7cdd1]Lv[d7cfd3]Lv[ff0000]Lv[ff0000]Lv[d7cfd3]Lv[d7d2d4]Lv[ff0000]Lv[d7d2d4]Lv[ff0000]Lv[d7d4d5]Lv[d7d4d5]Lv[ff0000]Lv[d7d4d5]Lv[d7d7d7]Lv[d7d7d7]Lv[d7d7d7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d7d7d7]Lv[d7d7d7]Lv[d7d0d3]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d7c9cf]Lv[d7c9cf]Lv[d7c9cf]Lv[d7c9cf]Lv[d7c3cb]Lv[d7c3cb]Lv[d7c3cb]Lv[00ff00]Lv[d7bcc8]Lv[d7bcc8]Lv[d7bcc8]Lv[d7bcc8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d7b5c3]Lv[d7aec0]Lv[d7aec0]Lv[ff0000]Lv[ff0000]Lv[d7a8bc]Lv[d7a8bc]Lv[ff0000]Lv[ff0000]Lv[d7a1b8]Lv[d7a1b8]Lv[d7a1b8]Lv[ff0000]Lv[d79ab4]Lv[d79ab4]Lv[d79ab4]Lv[ff0000]Lv[ff0000]Lv[d793b0]Lv[d793b0]Lv[d793b0]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d78dad]Lv[d786a8]Lv[d786a8]Lv[d786a8]Lv[00ff00]Lv[d77fa5]Lv[d77fa5]Lv[d77fa5]Lv[d77fa5]Lv",
    // Frame 31.
    "[d3769e]Lv[d3769e]Lv[00ff00]Lv[00ff00]Lv[d37aa0]Lv[00ff00]Lv[00ff00]Lv[d37aa0]Lv[d37ea3]Lv[d37ea3]Lv[0000ff]Lv[d37ea3]Lv[d383a5]Lv[d383a5]Lv[d383a5]Lv[d383a5]Lv[d387a7]Lv[d387a7]Lv[d387a7]Lv[d387a7]Lv[d38ba9]Lv[d38ba9]Lv[d38ba9]Lv[d38ba9]Lv[d38fac]Lv[d38fac]Lv[d38fac]Lv[d38fac]Lv[d393ae]Lv[d393ae]Lv[d393ae]Lv[d393ae]Lv[d398b1]Lv[d398b1]Lv[0000ff]Lv[d398b1]Lv[d39cb3]Lv[d39cb3]Lv[00ff00]Lv[00ff00]Lv[d3a0b6]Lv[00ff00]Lv[00ff00]Lv[d3a0b6]Lv[d3a5b8]Lv[d3a5b8]Lv[d3a5b8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d3adbd]Lv[d3adbd]Lv[d3adbd]Lv[0000ff]Lv[d3b1bf]Lv[d3b1bf]Lv[d3b1bf]Lv[d3b1bf]Lv[ff0000]Lv[d3b1bf]Lv[d3b1bf]Lv[d3b1bf]Lv[ff0000]Lv[ff0000]Lv[d3b3c1]Lv[d3b3c1]Lv[ff0000]Lv[d3b6c1]Lv[ff0000]Lv[d3b6c1]Lv[d3b8c3]Lv[ff0000]Lv[ff0000]Lv[d3b8c3]Lv[d3bbc5]Lv[d3bbc5]Lv[d3bbc5]Lv[0000ff]Lv[d3bdc6]Lv[d3bdc6]Lv[d3bdc6]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d3c1c9]Lv[d3c1c9]Lv[d3c1c9]Lv[d3c1c9]Lv[d3c4cb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d3c6cb]Lv[d3c6cb]Lv[d3c6cb]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d3c9cd]Lv[d3c9cd]Lv[d3cbcf]Lv[ff0000]Lv[d3cbcf]Lv[d3cbcf]Lv[d3ced0]Lv[ff0000]Lv[ff0000]Lv[d3ced0]Lv[d3d0d1]Lv[ff0000]Lv[d3d0d1]Lv[ff0000]Lv[d3d3d3]Lv[d3d3d3]Lv[ff0000]Lv[d3d3d3]Lv[d3d3d3]Lv[d3d3d3]Lv[d3d3d3]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d3cccf]Lv[d3cccf]Lv[d3c6cb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d3bfc7]Lv[d3bfc7]Lv[d3bfc7]Lv[d3bfc7]Lv[d3b8c4]Lv[d3b8c4]Lv[d3b8c4]Lv[00ff00]Lv[d3b2c0]Lv[d3b2c0]Lv[d3b2c0]Lv[d3b2c0]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d3abbd]Lv[d3a5b8]Lv[d3a5b8]Lv[ff0000]Lv[ff0000]Lv[d39eb4]Lv[d39eb4]Lv[ff0000]Lv[ff0000]Lv[d397b1]Lv[d397b1]Lv[d397b1]Lv[ff0000]Lv[d391ad]Lv[d391ad]Lv[d391ad]Lv[ff0000]Lv[ff0000]Lv[d38aa9]Lv[d38aa9]Lv[d38aa9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d383a5]Lv[d37da2]Lv[d37da2]Lv[d37da2]Lv[00ff00]Lv[d3769e]Lv[d3769e]Lv[d3769e]Lv[d3769e]Lv",
    // Frame 32.
    "[d0799e]Lv[d0799e]Lv[00ff00]Lv[00ff00]Lv[d07da0]Lv[00ff00]Lv[00ff00]Lv[d07da0]Lv[d081a3]Lv[d081a3]Lv[0000ff]Lv[d081a3]Lv[d085a5]Lv[d085a5]Lv[d085a5]Lv[d085a5]Lv[d089a7]Lv[d089a7]Lv[d089a7]Lv[d089a7]Lv[d08da9]Lv[d08da9]Lv[d08da9]Lv[d08da9]Lv[d091ac]Lv[d091ac]Lv[d091ac]Lv[d091ac]Lv[d096ae]Lv[d096ae]Lv[d096ae]Lv[d096ae]Lv[d09ab1]Lv[d09ab1]Lv[0000ff]Lv[d09ab1]Lv[d09eb3]Lv[d09eb3]Lv[00ff00]Lv[00ff00]Lv[d0a2b5]Lv[00ff00]Lv[00ff00]Lv[d0a2b5]Lv[d0a6b7]Lv[d0a6b7]Lv[d0a6b7]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d0aebc]Lv[d0aebc]Lv[d0aebc]Lv[0000ff]Lv[d0aebc]Lv[d0aebc]Lv[d0aebc]Lv[d0aebc]Lv[ff0000]Lv[d0b1be]Lv[d0b1be]Lv[d0b1be]Lv[ff0000]Lv[ff0000]Lv[d0b3bf]Lv[d0b3bf]Lv[ff0000]Lv[d0b6c0]Lv[ff0000]Lv[d0b6c0]Lv[d0b8c2]Lv[ff0000]Lv[ff0000]Lv[d0b8c2]Lv[d0bbc3]Lv[d0bbc3]Lv[d0bbc3]Lv[0000ff]Lv[d0bdc4]Lv[d0bdc4]Lv[d0bdc4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d0c1c8]Lv[d0c1c8]Lv[d0c1c8]Lv[d0c1c8]Lv[d0c3c8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d0c6ca]Lv[d0c6ca]Lv[d0c6ca]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d0c8cc]Lv[d0c8cc]Lv[d0cbcd]Lv[ff0000]Lv[d0cbcd]Lv[d0cbcd]Lv[d0cdce]Lv[ff0000]Lv[ff0000]Lv[d0cdce]Lv[d0d0d0]Lv[ff0000]Lv[d0d0d0]Lv[ff0000]Lv[d0d0d0]Lv[d0d0d0]Lv[ff0000]Lv[d0d0d0]Lv[d0c9cc]Lv[d0c9cc]Lv[d0c9cc]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d0c3c8]Lv[d0c3c8]Lv[d0bcc4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d0b6c1]Lv[d0b6c1]Lv[d0b6c1]Lv[d0b6c1]Lv[d0afbd]Lv[d0afbd]Lv[d0afbd]Lv[00ff00]Lv[d0a9ba]Lv[d0a9ba]Lv[d0a9ba]Lv[d0a9ba]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d0a2b6]Lv[d09cb2]Lv[d09cb2]Lv[ff0000]Lv[ff0000]Lv[d095ae]Lv[d095ae]Lv[ff0000]Lv[ff0000]Lv[d08faa]Lv[d08faa]Lv[d08faa]Lv[ff0000]Lv[d088a7]Lv[d088a7]Lv[d088a7]Lv[ff0000]Lv[ff0000]Lv[d082a3]Lv[d082a3]Lv[d082a3]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d07ba0]Lv[d0749c]Lv[d0749c]Lv[d0749c]Lv[00ff00]Lv[d0749c]Lv[d0749c]Lv[d0749c]Lv[d0749c]Lv",
    // Frame 33.
    "[ce7b9f]Lv[ce7b9f]Lv[00ff00]Lv[00ff00]Lv[ce7fa1]Lv[00ff00]Lv[00ff00]Lv[ce7fa1]Lv[ce83a3]Lv[ce83a3]Lv[0000ff]Lv[ce83a3]Lv[ce87a5]Lv[ce87a5]Lv[ce87a5]Lv[ce87a5]Lv[ce8ba8]Lv[ce8ba8]Lv[ce8ba8]Lv[ce8ba8]Lv[ce8faa]Lv[ce8faa]Lv[ce8faa]Lv[ce8faa]Lv[ce94ac]Lv[ce94ac]Lv[ce94ac]Lv[ce94ac]Lv[ce98af]Lv[ce98af]Lv[ce98af]Lv[ce98af]Lv[ce9cb1]Lv[ce9cb1]Lv[0000ff]Lv[ce9cb1]Lv[cea0b3]Lv[cea0b3]Lv[00ff00]Lv[00ff00]Lv[cea4b5]Lv[00ff00]Lv[00ff00]Lv[cea4b5]Lv[cea8b8]Lv[cea8b8]Lv[cea8b8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ceacba]Lv[ceacba]Lv[ceacba]Lv[0000ff]Lv[ceafbc]Lv[ceafbc]Lv[ceafbc]Lv[ceafbc]Lv[ff0000]Lv[ceb1bd]Lv[ceb1bd]Lv[ceb1bd]Lv[ff0000]Lv[ff0000]Lv[ceb4be]Lv[ceb4be]Lv[ff0000]Lv[ceb6c0]Lv[ff0000]Lv[ceb6c0]Lv[ceb9c1]Lv[ff0000]Lv[ff0000]Lv[ceb9c1]Lv[cebbc2]Lv[cebbc2]Lv[cebbc2]Lv[0000ff]Lv[cebdc4]Lv[cebdc4]Lv[cebdc4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cec1c6]Lv[cec1c6]Lv[cec1c6]Lv[cec1c6]Lv[cec4c8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cec6c9]Lv[cec6c9]Lv[cec6c9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cec9cb]Lv[cec9cb]Lv[cecbcc]Lv[ff0000]Lv[cecbcc]Lv[cecbcc]Lv[cecece]Lv[ff0000]Lv[ff0000]Lv[cecece]Lv[cecece]Lv[ff0000]Lv[cecece]Lv[ff0000]Lv[cec7c9]Lv[cec7c9]Lv[ff0000]Lv[cec7c9]Lv[cec1c6]Lv[cec1c6]Lv[cec1c6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cebac2]Lv[cebac2]Lv[ceb4bf]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ceadbb]Lv[ceadbb]Lv[ceadbb]Lv[ceadbb]Lv[cea7b8]Lv[cea7b8]Lv[cea7b8]Lv[00ff00]Lv[cea0b4]Lv[cea0b4]Lv[cea0b4]Lv[cea0b4]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ce9ab0]Lv[ce93ac]Lv[ce93ac]Lv[ff0000]Lv[ff0000]Lv[ce8da8]Lv[ce8da8]Lv[ff0000]Lv[ff0000]Lv[ce87a5]Lv[ce87a5]Lv[ce87a5]Lv[ff0000]Lv[ce80a1]Lv[ce80a1]Lv[ce80a1]Lv[ff0000]Lv[ff0000]Lv[ce7a9e]Lv[ce7a9e]Lv[ce7a9e]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ce739a]Lv[ce739a]Lv[ce739a]Lv[ce739a]Lv[00ff00]Lv[ce779c]Lv[ce779c]Lv[ce779c]Lv[ce779c]Lv",
    // Frame 34.
    "[cc7fa0]Lv[cc7fa0]Lv[00ff00]Lv[00ff00]Lv[cc83a2]Lv[00ff00]Lv[00ff00]Lv[cc83a2]Lv[cc87a4]Lv[cc87a4]Lv[0000ff]Lv[cc87a4]Lv[cc8ba7]Lv[cc8ba7]Lv[cc8ba7]Lv[cc8ba7]Lv[cc8fa9]Lv[cc8fa9]Lv[cc8fa9]Lv[cc8fa9]Lv[cc93ab]Lv[cc93ab]Lv[cc93ab]Lv[cc93ab]Lv[cc97ae]Lv[cc97ae]Lv[cc97ae]Lv[cc97ae]Lv[cc9bb0]Lv[cc9bb0]Lv[cc9bb0]Lv[cc9bb0]Lv[cc9fb2]Lv[cc9fb2]Lv[0000ff]Lv[cc9fb2]Lv[cca3b4]Lv[cca3b4]Lv[00ff00]Lv[00ff00]Lv[cca7b7]Lv[00ff00]Lv[00ff00]Lv[cca7b7]Lv[ccabb9]Lv[ccabb9]Lv[ccabb9]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ccaebb]Lv[ccaebb]Lv[ccaebb]Lv[0000ff]Lv[ccb0bb]Lv[ccb0bb]Lv[ccb0bb]Lv[ccb0bb]Lv[ff0000]Lv[ccb3bd]Lv[ccb3bd]Lv[ccb3bd]Lv[ff0000]Lv[ff0000]Lv[ccb5bf]Lv[ccb5bf]Lv[ff0000]Lv[ccb7c0]Lv[ff0000]Lv[ccb7c0]Lv[ccbac1]Lv[ff0000]Lv[ff0000]Lv[ccbac1]Lv[ccbbc3]Lv[ccbbc3]Lv[ccbbc3]Lv[0000ff]Lv[ccbec4]Lv[ccbec4]Lv[ccbec4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ccc3c7]Lv[ccc3c7]Lv[ccc3c7]Lv[ccc3c7]Lv[ccc5c8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ccc7ca]Lv[ccc7ca]Lv[ccc7ca]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cccacb]Lv[cccacb]Lv[cccccc]Lv[ff0000]Lv[cccccc]Lv[cccccc]Lv[cccccc]Lv[ff0000]Lv[ff0000]Lv[cccccc]Lv[ccc6c8]Lv[ff0000]Lv[ccc6c8]Lv[ff0000]Lv[ccbfc5]Lv[ccbfc5]Lv[ff0000]Lv[ccbfc5]Lv[ccb9c1]Lv[ccb9c1]Lv[ccb9c1]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ccb3be]Lv[ccb3be]Lv[ccacba]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cca6b7]Lv[cca6b7]Lv[cca6b7]Lv[cca6b7]Lv[cc9fb3]Lv[cc9fb3]Lv[cc9fb3]Lv[00ff00]Lv[cc99af]Lv[cc99af]Lv[cc99af]Lv[cc99af]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cc93ab]Lv[cc8ca7]Lv[cc8ca7]Lv[ff0000]Lv[ff0000]Lv[cc86a4]Lv[cc86a4]Lv[ff0000]Lv[ff0000]Lv[cc7fa0]Lv[cc7fa0]Lv[cc7fa0]Lv[ff0000]Lv[cc799d]Lv[cc799d]Lv[cc799d]Lv[ff0000]Lv[ff0000]Lv[cc7399]Lv[cc7399]Lv[cc7399]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cc7399]Lv[cc779b]Lv[cc779b]Lv[cc779b]Lv[00ff00]Lv[cc7b9e]Lv[cc7b9e]Lv[cc7b9e]Lv[cc7b9e]Lv",
    // Frame 35.
    "[cc82a2]Lv[cc82a2]Lv[00ff00]Lv[00ff00]Lv[cc86a4]Lv[00ff00]Lv[00ff00]Lv[cc86a4]Lv[cc8aa6]Lv[cc8aa6]Lv[0000ff]Lv[cc8aa6]Lv[cc8ea9]Lv[cc8ea9]Lv[cc8ea9]Lv[cc8ea9]Lv[cc93ab]Lv[cc93ab]Lv[cc93ab]Lv[cc93ab]Lv[cc97ae]Lv[cc97ae]Lv[cc97ae]Lv[cc97ae]Lv[cc9bb0]Lv[cc9bb0]Lv[cc9bb0]Lv[cc9bb0]Lv[cc9fb2]Lv[cc9fb2]Lv[cc9fb2]Lv[cc9fb2]Lv[cca3b4]Lv[cca3b4]Lv[0000ff]Lv[cca3b4]Lv[cca7b6]Lv[cca7b6]Lv[00ff00]Lv[00ff00]Lv[ccabb9]Lv[00ff00]Lv[00ff00]Lv[ccabb9]Lv[ccabb9]Lv[ccabb9]Lv[ccabb9]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ccb0bb]Lv[ccb0bb]Lv[ccb0bb]Lv[0000ff]Lv[ccb2bd]Lv[ccb2bd]Lv[ccb2bd]Lv[ccb2bd]Lv[ff0000]Lv[ccb5be]Lv[ccb5be]Lv[ccb5be]Lv[ff0000]Lv[ff0000]Lv[ccb7c0]Lv[ccb7c0]Lv[ff0000]Lv[ccbac1]Lv[ff0000]Lv[ccbac1]Lv[ccbbc2]Lv[ff0000]Lv[ff0000]Lv[ccbbc2]Lv[ccbec4]Lv[ccbec4]Lv[ccbec4]Lv[0000ff]Lv[ccc0c5]Lv[ccc0c5]Lv[ccc0c5]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ccc5c8]Lv[ccc5c8]Lv[ccc5c8]Lv[ccc5c8]Lv[ccc7ca]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cccaca]Lv[cccaca]Lv[cccaca]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cccccc]Lv[cccccc]Lv[cccccc]Lv[ff0000]Lv[cccccc]Lv[cccccc]Lv[ccc6c8]Lv[ff0000]Lv[ff0000]Lv[ccc6c8]Lv[ccbfc5]Lv[ff0000]Lv[ccbfc5]Lv[ff0000]Lv[ccb9c1]Lv[ccb9c1]Lv[ff0000]Lv[ccb9c1]Lv[ccb2be]Lv[ccb2be]Lv[ccb2be]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ccacba]Lv[ccacba]Lv[cca6b6]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cc9fb2]Lv[cc9fb2]Lv[cc9fb2]Lv[cc9fb2]Lv[cc99ae]Lv[cc99ae]Lv[cc99ae]Lv[00ff00]Lv[cc92ab]Lv[cc92ab]Lv[cc92ab]Lv[cc92ab]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cc8ca7]Lv[cc86a4]Lv[cc86a4]Lv[ff0000]Lv[ff0000]Lv[cc7fa0]Lv[cc7fa0]Lv[ff0000]Lv[ff0000]Lv[cc799d]Lv[cc799d]Lv[cc799d]Lv[ff0000]Lv[cc7299]Lv[cc7299]Lv[cc7299]Lv[ff0000]Lv[ff0000]Lv[cc7299]Lv[cc7299]Lv[cc7299]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cc769b]Lv[cc7a9e]Lv[cc7a9e]Lv[cc7a9e]Lv[00ff00]Lv[cc7ea0]Lv[cc7ea0]Lv[cc7ea0]Lv[cc7ea0]Lv",
    // Frame 36.
    "[cd87a5]Lv[cd87a5]Lv[00ff00]Lv[00ff00]Lv[cd8ba7]Lv[00ff00]Lv[00ff00]Lv[cd8ba7]Lv[cd8fa9]Lv[cd8fa9]Lv[0000ff]Lv[cd8fa9]Lv[cd94ac]Lv[cd94ac]Lv[cd94ac]Lv[cd94ac]Lv[cd98ae]Lv[cd98ae]Lv[cd98ae]Lv[cd98ae]Lv[cd9cb1]Lv[cd9cb1]Lv[cd9cb1]Lv[cd9cb1]Lv[cda0b2]Lv[cda0b2]Lv[cda0b2]Lv[cda0b2]Lv[cda4b5]Lv[cda4b5]Lv[cda4b5]Lv[cda4b5]Lv[cda8b7]Lv[cda8b7]Lv[0000ff]Lv[cda8b7]Lv[cdacba]Lv[cdacba]Lv[00ff00]Lv[00ff00]Lv[cdacba]Lv[00ff00]Lv[00ff00]Lv[cdacba]Lv[cdaebb]Lv[cdaebb]Lv[cdaebb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cdb3be]Lv[cdb3be]Lv[cdb3be]Lv[0000ff]Lv[cdb5bf]Lv[cdb5bf]Lv[cdb5bf]Lv[cdb5bf]Lv[ff0000]Lv[cdb8c1]Lv[cdb8c1]Lv[cdb8c1]Lv[ff0000]Lv[ff0000]Lv[cdbac2]Lv[cdbac2]Lv[ff0000]Lv[cdbcc3]Lv[ff0000]Lv[cdbcc3]Lv[cdbec5]Lv[ff0000]Lv[ff0000]Lv[cdbec5]Lv[cdc1c6]Lv[cdc1c6]Lv[cdc1c6]Lv[0000ff]Lv[cdc3c7]Lv[cdc3c7]Lv[cdc3c7]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cdc8ca]Lv[cdc8ca]Lv[cdc8ca]Lv[cdc8ca]Lv[cdcacb]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cdcdcd]Lv[cdcdcd]Lv[cdcdcd]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cdcdcd]Lv[cdcdcd]Lv[cdc6c9]Lv[ff0000]Lv[cdc6c9]Lv[cdc6c9]Lv[cdc0c6]Lv[ff0000]Lv[ff0000]Lv[cdc0c6]Lv[cdbac2]Lv[ff0000]Lv[cdbac2]Lv[ff0000]Lv[cdb3be]Lv[cdb3be]Lv[ff0000]Lv[cdb3be]Lv[cdadba]Lv[cdadba]Lv[cdadba]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cda6b7]Lv[cda6b7]Lv[cda0b3]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cd99af]Lv[cd99af]Lv[cd99af]Lv[cd99af]Lv[cd93ac]Lv[cd93ac]Lv[cd93ac]Lv[00ff00]Lv[cd8da8]Lv[cd8da8]Lv[cd8da8]Lv[cd8da8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cd86a5]Lv[cd80a1]Lv[cd80a1]Lv[ff0000]Lv[ff0000]Lv[cd799d]Lv[cd799d]Lv[ff0000]Lv[ff0000]Lv[cd7399]Lv[cd7399]Lv[cd7399]Lv[ff0000]Lv[cd7399]Lv[cd7399]Lv[cd7399]Lv[ff0000]Lv[ff0000]Lv[cd779c]Lv[cd779c]Lv[cd779c]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cd7b9e]Lv[cd7fa1]Lv[cd7fa1]Lv[cd7fa1]Lv[00ff00]Lv[cd83a2]Lv[cd83a2]Lv[cd83a2]Lv[cd83a2]Lv",
    // Frame 37.
    "[ce8ca8]Lv[ce8ca8]Lv[00ff00]Lv[00ff00]Lv[ce90ab]Lv[00ff00]Lv[00ff00]Lv[ce90ab]Lv[ce95ad]Lv[ce95ad]Lv[0000ff]Lv[ce95ad]Lv[ce99b0]Lv[ce99b0]Lv[ce99b0]Lv[ce99b0]Lv[ce9db2]Lv[ce9db2]Lv[ce9db2]Lv[ce9db2]Lv[cea1b4]Lv[cea1b4]Lv[cea1b4]Lv[cea1b4]Lv[cea5b6]Lv[cea5b6]Lv[cea5b6]Lv[cea5b6]Lv[cea9b9]Lv[cea9b9]Lv[cea9b9]Lv[cea9b9]Lv[ceadbb]Lv[ceadbb]Lv[0000ff]Lv[ceadbb]Lv[ceadbb]Lv[ceadbb]Lv[00ff00]Lv[00ff00]Lv[ceb0bd]Lv[00ff00]Lv[00ff00]Lv[ceb0bd]Lv[ceb2bd]Lv[ceb2bd]Lv[ceb2bd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ceb7c1]Lv[ceb7c1]Lv[ceb7c1]Lv[0000ff]Lv[ceb9c2]Lv[ceb9c2]Lv[ceb9c2]Lv[ceb9c2]Lv[ff0000]Lv[cebcc3]Lv[cebcc3]Lv[cebcc3]Lv[ff0000]Lv[ff0000]Lv[cebdc5]Lv[cebdc5]Lv[ff0000]Lv[cec0c6]Lv[ff0000]Lv[cec0c6]Lv[cec2c7]Lv[ff0000]Lv[ff0000]Lv[cec2c7]Lv[cec5c9]Lv[cec5c9]Lv[cec5c9]Lv[0000ff]Lv[cec7ca]Lv[cec7ca]Lv[cec7ca]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cecccd]Lv[cecccd]Lv[cecccd]Lv[cecccd]Lv[cecece]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[cecece]Lv[cecece]Lv[cecece]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cec8ca]Lv[cec8ca]Lv[cec2c7]Lv[ff0000]Lv[cec2c7]Lv[cec2c7]Lv[cebbc3]Lv[ff0000]Lv[ff0000]Lv[cebbc3]Lv[ceb5c0]Lv[ff0000]Lv[ceb5c0]Lv[ff0000]Lv[ceaebc]Lv[ceaebc]Lv[ff0000]Lv[ceaebc]Lv[cea8b9]Lv[cea8b9]Lv[cea8b9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[cea1b5]Lv[cea1b5]Lv[ce9bb1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ce94ad]Lv[ce94ad]Lv[ce94ad]Lv[ce94ad]Lv[ce8ea9]Lv[ce8ea9]Lv[ce8ea9]Lv[00ff00]Lv[ce87a6]Lv[ce87a6]Lv[ce87a6]Lv[ce87a6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ce81a2]Lv[ce7a9f]Lv[ce7a9f]Lv[ff0000]Lv[ff0000]Lv[ce749b]Lv[ce749b]Lv[ff0000]Lv[ff0000]Lv[ce749b]Lv[ce749b]Lv[ce749b]Lv[ff0000]Lv[ce789d]Lv[ce789d]Lv[ce789d]Lv[ff0000]Lv[ff0000]Lv[ce7ca0]Lv[ce7ca0]Lv[ce7ca0]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ce80a2]Lv[ce84a4]Lv[ce84a4]Lv[ce84a4]Lv[00ff00]Lv[ce88a6]Lv[ce88a6]Lv[ce88a6]Lv[ce88a6]Lv",
    // Frame 38.
    "[d192ad]Lv[d192ad]Lv[00ff00]Lv[00ff00]Lv[d197b0]Lv[00ff00]Lv[00ff00]Lv[d197b0]Lv[d19bb2]Lv[d19bb2]Lv[0000ff]Lv[d19bb2]Lv[d19fb4]Lv[d19fb4]Lv[d19fb4]Lv[d19fb4]Lv[d1a3b6]Lv[d1a3b6]Lv[d1a3b6]Lv[d1a3b6]Lv[d1a7b9]Lv[d1a7b9]Lv[d1a7b9]Lv[d1a7b9]Lv[d1abbb]Lv[d1abbb]Lv[d1abbb]Lv[d1abbb]Lv[d1b0bd]Lv[d1b0bd]Lv[d1b0bd]Lv[d1b0bd]Lv[d1b0bd]Lv[d1b0bd]Lv[0000ff]Lv[d1b0bd]Lv[d1b2bf]Lv[d1b2bf]Lv[00ff00]Lv[00ff00]Lv[d1b4c0]Lv[00ff00]Lv[00ff00]Lv[d1b4c0]Lv[d1b7c2]Lv[d1b7c2]Lv[d1b7c2]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d1bcc5]Lv[d1bcc5]Lv[d1bcc5]Lv[0000ff]Lv[d1bec6]Lv[d1bec6]Lv[d1bec6]Lv[d1bec6]Lv[ff0000]Lv[d1c0c7]Lv[d1c0c7]Lv[d1c0c7]Lv[ff0000]Lv[ff0000]Lv[d1c2c9]Lv[d1c2c9]Lv[ff0000]Lv[d1c5ca]Lv[ff0000]Lv[d1c5ca]Lv[d1c7cb]Lv[ff0000]Lv[ff0000]Lv[d1c7cb]Lv[d1cacd]Lv[d1cacd]Lv[d1cacd]Lv[0000ff]Lv[d1cccf]Lv[d1cccf]Lv[d1cccf]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d1d1d1]Lv[d1d1d1]Lv[d1d1d1]Lv[d1d1d1]Lv[d1d1d1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d1cbcd]Lv[d1cbcd]Lv[d1cbcd]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d1c4ca]Lv[d1c4ca]Lv[d1bdc6]Lv[ff0000]Lv[d1bdc6]Lv[d1bdc6]Lv[d1b7c2]Lv[ff0000]Lv[ff0000]Lv[d1b7c2]Lv[d1b0be]Lv[ff0000]Lv[d1b0be]Lv[ff0000]Lv[d1aabb]Lv[d1aabb]Lv[ff0000]Lv[d1aabb]Lv[d1a3b7]Lv[d1a3b7]Lv[d1a3b7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d19db3]Lv[d19db3]Lv[d196b0]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d190ab]Lv[d190ab]Lv[d190ab]Lv[d190ab]Lv[d189a8]Lv[d189a8]Lv[d189a8]Lv[00ff00]Lv[d182a4]Lv[d182a4]Lv[d182a4]Lv[d182a4]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d17ca1]Lv[d1759d]Lv[d1759d]Lv[ff0000]Lv[ff0000]Lv[d1759d]Lv[d1759d]Lv[ff0000]Lv[ff0000]Lv[d1799f]Lv[d1799f]Lv[d1799f]Lv[ff0000]Lv[d17da2]Lv[d17da2]Lv[d17da2]Lv[ff0000]Lv[ff0000]Lv[d182a4]Lv[d182a4]Lv[d182a4]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d186a6]Lv[d18aa8]Lv[d18aa8]Lv[d18aa8]Lv[00ff00]Lv[d18eab]Lv[d18eab]Lv[d18eab]Lv[d18eab]Lv",
    // Frame 39.
    "[d599b3]Lv[d599b3]Lv[00ff00]Lv[00ff00]Lv[d59eb5]Lv[00ff00]Lv[00ff00]Lv[d59eb5]Lv[d5a2b8]Lv[d5a2b8]Lv[0000ff]Lv[d5a2b8]Lv[d5a6b9]Lv[d5a6b9]Lv[d5a6b9]Lv[d5a6b9]Lv[d5aabc]Lv[d5aabc]Lv[d5aabc]Lv[d5aabc]Lv[d5aebe]Lv[d5aebe]Lv[d5aebe]Lv[d5aebe]Lv[d5b3c1]Lv[d5b3c1]Lv[d5b3c1]Lv[d5b3c1]Lv[d5b3c1]Lv[d5b3c1]Lv[d5b3c1]Lv[d5b3c1]Lv[d5b5c2]Lv[d5b5c2]Lv[0000ff]Lv[d5b5c2]Lv[d5b8c3]Lv[d5b8c3]Lv[00ff00]Lv[00ff00]Lv[d5bac5]Lv[00ff00]Lv[00ff00]Lv[d5bac5]Lv[d5bdc7]Lv[d5bdc7]Lv[d5bdc7]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d5c2c9]Lv[d5c2c9]Lv[d5c2c9]Lv[0000ff]Lv[d5c3cb]Lv[d5c3cb]Lv[d5c3cb]Lv[d5c3cb]Lv[ff0000]Lv[d5c6cc]Lv[d5c6cc]Lv[d5c6cc]Lv[ff0000]Lv[ff0000]Lv[d5c8cd]Lv[d5c8cd]Lv[ff0000]Lv[d5cbcf]Lv[ff0000]Lv[d5cbcf]Lv[d5cdd1]Lv[ff0000]Lv[ff0000]Lv[d5cdd1]Lv[d5d0d2]Lv[d5d0d2]Lv[d5d0d2]Lv[0000ff]Lv[d5d2d3]Lv[d5d2d3]Lv[d5d2d3]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d5d5d5]Lv[d5d5d5]Lv[d5d5d5]Lv[d5d5d5]Lv[d5ced1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d5c7cd]Lv[d5c7cd]Lv[d5c7cd]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d5c1c9]Lv[d5c1c9]Lv[d5bac6]Lv[ff0000]Lv[d5bac6]Lv[d5bac6]Lv[d5b3c2]Lv[ff0000]Lv[ff0000]Lv[d5b3c2]Lv[d5adbe]Lv[ff0000]Lv[d5adbe]Lv[ff0000]Lv[d5a6ba]Lv[d5a6ba]Lv[ff0000]Lv[d5a6ba]Lv[d59fb6]Lv[d59fb6]Lv[d59fb6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d599b3]Lv[d599b3]Lv[d592ae]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d58bab]Lv[d58bab]Lv[d58bab]Lv[d58bab]Lv[d585a7]Lv[d585a7]Lv[d585a7]Lv[00ff00]Lv[d57ea4]Lv[d57ea4]Lv[d57ea4]Lv[d57ea4]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d5779f]Lv[d5779f]Lv[d5779f]Lv[ff0000]Lv[ff0000]Lv[d57ba2]Lv[d57ba2]Lv[ff0000]Lv[ff0000]Lv[d580a4]Lv[d580a4]Lv[d580a4]Lv[ff0000]Lv[d584a7]Lv[d584a7]Lv[d584a7]Lv[ff0000]Lv[ff0000]Lv[d588a9]Lv[d588a9]Lv[d588a9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d58cab]Lv[d590ae]Lv[d590ae]Lv[d590ae]Lv[00ff00]Lv[d594b0]Lv[d594b0]Lv[d594b0]Lv[d594b0]Lv",
    // Frame 40.
    "[d9a1b9]Lv[d9a1b9]Lv[00ff00]Lv[00ff00]Lv[d9a5bb]Lv[00ff00]Lv[00ff00]Lv[d9a5bb]Lv[d9a9bd]Lv[d9a9bd]Lv[0000ff]Lv[d9a9bd]Lv[d9aec0]Lv[d9aec0]Lv[d9aec0]Lv[d9aec0]Lv[d9b2c2]Lv[d9b2c2]Lv[d9b2c2]Lv[d9b2c2]Lv[d9b6c5]Lv[d9b6c5]Lv[d9b6c5]Lv[d9b6c5]Lv[d9b6c5]Lv[d9b6c5]Lv[d9b6c5]Lv[d9b6c5]Lv[d9b9c6]Lv[d9b9c6]Lv[d9b9c6]Lv[d9b9c6]Lv[d9bbc7]Lv[d9bbc7]Lv[0000ff]Lv[d9bbc7]Lv[d9bec9]Lv[d9bec9]Lv[00ff00]Lv[00ff00]Lv[d9c0cb]Lv[00ff00]Lv[00ff00]Lv[d9c0cb]Lv[d9c3cc]Lv[d9c3cc]Lv[d9c3cc]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d9c7cf]Lv[d9c7cf]Lv[d9c7cf]Lv[0000ff]Lv[d9cad1]Lv[d9cad1]Lv[d9cad1]Lv[d9cad1]Lv[ff0000]Lv[d9ccd1]Lv[d9ccd1]Lv[d9ccd1]Lv[ff0000]Lv[ff0000]Lv[d9cfd3]Lv[d9cfd3]Lv[ff0000]Lv[d9d1d5]Lv[ff0000]Lv[d9d1d5]Lv[d9d4d7]Lv[ff0000]Lv[ff0000]Lv[d9d4d7]Lv[d9d7d7]Lv[d9d7d7]Lv[d9d7d7]Lv[0000ff]Lv[d9d9d9]Lv[d9d9d9]Lv[d9d9d9]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d9d2d5]Lv[d9d2d5]Lv[d9d2d5]Lv[d9d2d5]Lv[d9cbd1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d9c5cd]Lv[d9c5cd]Lv[d9c5cd]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d9beca]Lv[d9beca]Lv[d9b7c6]Lv[ff0000]Lv[d9b7c6]Lv[d9b7c6]Lv[d9b0c2]Lv[ff0000]Lv[ff0000]Lv[d9b0c2]Lv[d9a9be]Lv[ff0000]Lv[d9a9be]Lv[ff0000]Lv[d9a3ba]Lv[d9a3ba]Lv[ff0000]Lv[d9a3ba]Lv[d99cb6]Lv[d99cb6]Lv[d99cb6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d995b2]Lv[d995b2]Lv[d98eaf]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[d987aa]Lv[d987aa]Lv[d987aa]Lv[d987aa]Lv[d981a7]Lv[d981a7]Lv[d981a7]Lv[00ff00]Lv[d97aa3]Lv[d97aa3]Lv[d97aa3]Lv[d97aa3]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d97aa3]Lv[d97ea5]Lv[d97ea5]Lv[ff0000]Lv[ff0000]Lv[d982a8]Lv[d982a8]Lv[ff0000]Lv[ff0000]Lv[d987aa]Lv[d987aa]Lv[d987aa]Lv[ff0000]Lv[d98bac]Lv[d98bac]Lv[d98bac]Lv[ff0000]Lv[ff0000]Lv[d98faf]Lv[d98faf]Lv[d98faf]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[d993b1]Lv[d998b4]Lv[d998b4]Lv[d998b4]Lv[00ff00]Lv[d99db6]Lv[d99db6]Lv[d99db6]Lv[d99db6]Lv",
    // Frame 41.
    "[dea9c0]Lv[dea9c0]Lv[00ff00]Lv[00ff00]Lv[deadc1]Lv[00ff00]Lv[00ff00]Lv[deadc1]Lv[deb2c4]Lv[deb2c4]Lv[0000ff]Lv[deb2c4]Lv[deb6c7]Lv[deb6c7]Lv[deb6c7]Lv[deb6c7]Lv[debac9]Lv[debac9]Lv[debac9]Lv[debac9]Lv[debac9]Lv[debac9]Lv[debac9]Lv[debac9]Lv[debdcb]Lv[debdcb]Lv[debdcb]Lv[debdcb]Lv[dec0cc]Lv[dec0cc]Lv[dec0cc]Lv[dec0cc]Lv[dec2ce]Lv[dec2ce]Lv[0000ff]Lv[dec2ce]Lv[dec5cf]Lv[dec5cf]Lv[00ff00]Lv[00ff00]Lv[dec8d1]Lv[00ff00]Lv[00ff00]Lv[dec8d1]Lv[decad2]Lv[decad2]Lv[decad2]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[decfd6]Lv[decfd6]Lv[decfd6]Lv[0000ff]Lv[ded1d6]Lv[ded1d6]Lv[ded1d6]Lv[ded1d6]Lv[ff0000]Lv[ded4d8]Lv[ded4d8]Lv[ded4d8]Lv[ff0000]Lv[ff0000]Lv[ded6da]Lv[ded6da]Lv[ff0000]Lv[ded9dc]Lv[ff0000]Lv[ded9dc]Lv[dedcdc]Lv[ff0000]Lv[ff0000]Lv[dedcdc]Lv[dedede]Lv[dedede]Lv[dedede]Lv[0000ff]Lv[dedede]Lv[dedede]Lv[dedede]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ded0d6]Lv[ded0d6]Lv[ded0d6]Lv[ded0d6]Lv[dec9d2]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[dec2cf]Lv[dec2cf]Lv[dec2cf]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[debbca]Lv[debbca]Lv[deb4c7]Lv[ff0000]Lv[deb4c7]Lv[deb4c7]Lv[deadc2]Lv[ff0000]Lv[ff0000]Lv[deadc2]Lv[dea6be]Lv[ff0000]Lv[dea6be]Lv[ff0000]Lv[de9fba]Lv[de9fba]Lv[ff0000]Lv[de9fba]Lv[de99b6]Lv[de99b6]Lv[de99b6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[de92b3]Lv[de92b3]Lv[de8bae]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[de84ab]Lv[de84ab]Lv[de84ab]Lv[de84ab]Lv[de7da6]Lv[de7da6]Lv[de7da6]Lv[00ff00]Lv[de7da6]Lv[de7da6]Lv[de7da6]Lv[de7da6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[de81a9]Lv[de85ac]Lv[de85ac]Lv[ff0000]Lv[ff0000]Lv[de8aae]Lv[de8aae]Lv[ff0000]Lv[ff0000]Lv[de8eb0]Lv[de8eb0]Lv[de8eb0]Lv[ff0000]Lv[de92b3]Lv[de92b3]Lv[de92b3]Lv[ff0000]Lv[ff0000]Lv[de97b5]Lv[de97b5]Lv[de97b5]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[de9bb8]Lv[dea0ba]Lv[dea0ba]Lv[dea0ba]Lv[00ff00]Lv[dea5bd]Lv[dea5bd]Lv[dea5bd]Lv[dea5bd]Lv",
    // Frame 42.
    "[e4b2c6]Lv[e4b2c6]Lv[00ff00]Lv[00ff00]Lv[e4b6c9]Lv[00ff00]Lv[00ff00]Lv[e4b6c9]Lv[e4bbcc]Lv[e4bbcc]Lv[0000ff]Lv[e4bbcc]Lv[e4bfcf]Lv[e4bfcf]Lv[e4bfcf]Lv[e4bfcf]Lv[e4bfcf]Lv[e4bfcf]Lv[e4bfcf]Lv[e4bfcf]Lv[e4c2d0]Lv[e4c2d0]Lv[e4c2d0]Lv[e4c2d0]Lv[e4c5d1]Lv[e4c5d1]Lv[e4c5d1]Lv[e4c5d1]Lv[e4c7d3]Lv[e4c7d3]Lv[e4c7d3]Lv[e4c7d3]Lv[e4cad5]Lv[e4cad5]Lv[0000ff]Lv[e4cad5]Lv[e4cdd7]Lv[e4cdd7]Lv[00ff00]Lv[00ff00]Lv[e4cfd7]Lv[00ff00]Lv[00ff00]Lv[e4cfd7]Lv[e4d1d9]Lv[e4d1d9]Lv[e4d1d9]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e4d7dc]Lv[e4d7dc]Lv[e4d7dc]Lv[0000ff]Lv[e4d9de]Lv[e4d9de]Lv[e4d9de]Lv[e4d9de]Lv[ff0000]Lv[e4dce0]Lv[e4dce0]Lv[e4dce0]Lv[ff0000]Lv[ff0000]Lv[e4dfe1]Lv[e4dfe1]Lv[ff0000]Lv[e4e1e2]Lv[ff0000]Lv[e4e1e2]Lv[e4e4e4]Lv[ff0000]Lv[ff0000]Lv[e4e4e4]Lv[e4e4e4]Lv[e4e4e4]Lv[e4e4e4]Lv[0000ff]Lv[e4dde0]Lv[e4dde0]Lv[e4dde0]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e4cfd7]Lv[e4cfd7]Lv[e4cfd7]Lv[e4cfd7]Lv[e4c7d4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e4c0cf]Lv[e4c0cf]Lv[e4c0cf]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e4b9cc]Lv[e4b9cc]Lv[e4b2c7]Lv[ff0000]Lv[e4b2c7]Lv[e4b2c7]Lv[e4abc3]Lv[ff0000]Lv[ff0000]Lv[e4abc3]Lv[e4a4bf]Lv[ff0000]Lv[e4a4bf]Lv[ff0000]Lv[e49cbb]Lv[e49cbb]Lv[ff0000]Lv[e49cbb]Lv[e495b7]Lv[e495b7]Lv[e495b7]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e48eb3]Lv[e48eb3]Lv[e487af]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[e480ab]Lv[e480ab]Lv[e480ab]Lv[e480ab]Lv[e480ab]Lv[e480ab]Lv[e480ab]Lv[00ff00]Lv[e484ad]Lv[e484ad]Lv[e484ad]Lv[e484ad]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e489b0]Lv[e48db3]Lv[e48db3]Lv[ff0000]Lv[ff0000]Lv[e492b5]Lv[e492b5]Lv[ff0000]Lv[ff0000]Lv[e496b7]Lv[e496b7]Lv[e496b7]Lv[ff0000]Lv[e49bba]Lv[e49bba]Lv[e49bba]Lv[ff0000]Lv[ff0000]Lv[e49fbd]Lv[e49fbd]Lv[e49fbd]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[e4a4bf]Lv[e4a9c2]Lv[e4a9c2]Lv[e4a9c2]Lv[00ff00]Lv[e4adc5]Lv[e4adc5]Lv[e4adc5]Lv[e4adc5]Lv",
    // Frame 43.
    "[eabbcf]Lv[eabbcf]Lv[00ff00]Lv[00ff00]Lv[eac0d1]Lv[00ff00]Lv[00ff00]Lv[eac0d1]Lv[eac5d4]Lv[eac5d4]Lv[0000ff]Lv[eac5d4]Lv[eac5d4]Lv[eac5d4]Lv[eac5d4]Lv[eac5d4]Lv[eac7d6]Lv[eac7d6]Lv[eac7d6]Lv[eac7d6]Lv[eacad7]Lv[eacad7]Lv[eacad7]Lv[eacad7]Lv[eacdd9]Lv[eacdd9]Lv[eacdd9]Lv[eacdd9]Lv[ead0db]Lv[ead0db]Lv[ead0db]Lv[ead0db]Lv[ead2dc]Lv[ead2dc]Lv[0000ff]Lv[ead2dc]Lv[ead5dd]Lv[ead5dd]Lv[00ff00]Lv[00ff00]Lv[ead7df]Lv[00ff00]Lv[00ff00]Lv[ead7df]Lv[eadae1]Lv[eadae1]Lv[eadae1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[eadfe4]Lv[eadfe4]Lv[eadfe4]Lv[0000ff]Lv[eae2e6]Lv[eae2e6]Lv[eae2e6]Lv[eae2e6]Lv[ff0000]Lv[eae5e8]Lv[eae5e8]Lv[eae5e8]Lv[ff0000]Lv[ff0000]Lv[eae8e8]Lv[eae8e8]Lv[ff0000]Lv[eaeaea]Lv[ff0000]Lv[eaeaea]Lv[eaeaea]Lv[ff0000]Lv[ff0000]Lv[eaeaea]Lv[eae3e6]Lv[eae3e6]Lv[eae3e6]Lv[0000ff]Lv[eadce2]Lv[eadce2]Lv[eadce2]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[eacdda]Lv[eacdda]Lv[eacdda]Lv[eacdda]Lv[eac6d5]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[eabed1]Lv[eabed1]Lv[eabed1]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[eab7cd]Lv[eab7cd]Lv[eaafc8]Lv[ff0000]Lv[eaafc8]Lv[eaafc8]Lv[eaa8c5]Lv[ff0000]Lv[ff0000]Lv[eaa8c5]Lv[eaa1c0]Lv[ff0000]Lv[eaa1c0]Lv[ff0000]Lv[ea99bc]Lv[ea99bc]Lv[ff0000]Lv[ea99bc]Lv[ea92b8]Lv[ea92b8]Lv[ea92b8]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ea8bb4]Lv[ea8bb4]Lv[ea83af]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[ea83af]Lv[ea83af]Lv[ea83af]Lv[ea83af]Lv[ea88b2]Lv[ea88b2]Lv[ea88b2]Lv[00ff00]Lv[ea8db5]Lv[ea8db5]Lv[ea8db5]Lv[ea8db5]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[ea91b8]Lv[ea96ba]Lv[ea96ba]Lv[ff0000]Lv[ff0000]Lv[ea9abc]Lv[ea9abc]Lv[ff0000]Lv[ff0000]Lv[ea9fbf]Lv[ea9fbf]Lv[ea9fbf]Lv[ff0000]Lv[eaa4c2]Lv[eaa4c2]Lv[eaa4c2]Lv[ff0000]Lv[ff0000]Lv[eaa9c5]Lv[eaa9c5]Lv[eaa9c5]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[eaaec7]Lv[eab2ca]Lv[eab2ca]Lv[eab2ca]Lv[00ff00]Lv[eab7cc]Lv[eab7cc]Lv[eab7cc]Lv[eab7cc]Lv",
    // Frame 44.
    "[f1c5d7]Lv[f1c5d7]Lv[00ff00]Lv[00ff00]Lv[f1cada]Lv[00ff00]Lv[00ff00]Lv[f1cada]Lv[f1cada]Lv[f1cada]Lv[0000ff]Lv[f1cada]Lv[f1cddc]Lv[f1cddc]Lv[f1cddc]Lv[f1cddc]Lv[f1d0dd]Lv[f1d0dd]Lv[f1d0dd]Lv[f1d0dd]Lv[f1d3df]Lv[f1d3df]Lv[f1d3df]Lv[f1d3df]Lv[f1d6e1]Lv[f1d6e1]Lv[f1d6e1]Lv[f1d6e1]Lv[f1d8e3]Lv[f1d8e3]Lv[f1d8e3]Lv[f1d8e3]Lv[f1dbe4]Lv[f1dbe4]Lv[0000ff]Lv[f1dbe4]Lv[f1dde6]Lv[f1dde6]Lv[00ff00]Lv[00ff00]Lv[f1e0e7]Lv[00ff00]Lv[00ff00]Lv[f1e0e7]Lv[f1e3e8]Lv[f1e3e8]Lv[f1e3e8]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f1e8ec]Lv[f1e8ec]Lv[f1e8ec]Lv[0000ff]Lv[f1ebee]Lv[f1ebee]Lv[f1ebee]Lv[f1ebee]Lv[ff0000]Lv[f1eeef]Lv[f1eeef]Lv[f1eeef]Lv[ff0000]Lv[ff0000]Lv[f1f1f1]Lv[f1f1f1]Lv[ff0000]Lv[f1f1f1]Lv[ff0000]Lv[f1f1f1]Lv[f1e9ec]Lv[ff0000]Lv[ff0000]Lv[f1e9ec]Lv[f1e2e8]Lv[f1e2e8]Lv[f1e2e8]Lv[0000ff]Lv[f1dae4]Lv[f1dae4]Lv[f1dae4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f1cbdb]Lv[f1cbdb]Lv[f1cbdb]Lv[f1cbdb]Lv[f1c4d7]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f1bcd3]Lv[f1bcd3]Lv[f1bcd3]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f1b4ce]Lv[f1b4ce]Lv[f1adca]Lv[ff0000]Lv[f1adca]Lv[f1adca]Lv[f1a5c5]Lv[ff0000]Lv[ff0000]Lv[f1a5c5]Lv[f19ec2]Lv[ff0000]Lv[f19ec2]Lv[ff0000]Lv[f196bd]Lv[f196bd]Lv[ff0000]Lv[f196bd]Lv[f18fb9]Lv[f18fb9]Lv[f18fb9]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f187b4]Lv[f187b4]Lv[f187b4]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f18cb7]Lv[f18cb7]Lv[f18cb7]Lv[f18cb7]Lv[f191ba]Lv[f191ba]Lv[f191ba]Lv[00ff00]Lv[f195bd]Lv[f195bd]Lv[f195bd]Lv[f195bd]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f19abf]Lv[f19fc2]Lv[f19fc2]Lv[ff0000]Lv[ff0000]Lv[f1a3c5]Lv[f1a3c5]Lv[ff0000]Lv[ff0000]Lv[f1a8c7]Lv[f1a8c7]Lv[f1a8c7]Lv[ff0000]Lv[f1aeca]Lv[f1aeca]Lv[f1aeca]Lv[ff0000]Lv[ff0000]Lv[f1b3cd]Lv[f1b3cd]Lv[f1b3cd]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f1b7d0]Lv[f1bcd2]Lv[f1bcd2]Lv[f1bcd2]Lv[00ff00]Lv[f1c1d5]Lv[f1c1d5]Lv[f1c1d5]Lv[f1c1d5]Lv",
    // Frame 45.
    "[f8d0e1]Lv[f8d0e1]Lv[00ff00]Lv[00ff00]Lv[f8d0e1]Lv[00ff00]Lv[00ff00]Lv[f8d0e1]Lv[f8d3e3]Lv[f8d3e3]Lv[0000ff]Lv[f8d3e3]Lv[f8d6e3]Lv[f8d6e3]Lv[f8d6e3]Lv[f8d6e3]Lv[f8d9e5]Lv[f8d9e5]Lv[f8d9e5]Lv[f8d9e5]Lv[f8dce7]Lv[f8dce7]Lv[f8dce7]Lv[f8dce7]Lv[f8dfe9]Lv[f8dfe9]Lv[f8dfe9]Lv[f8dfe9]Lv[f8e2ea]Lv[f8e2ea]Lv[f8e2ea]Lv[f8e2ea]Lv[f8e3ec]Lv[f8e3ec]Lv[0000ff]Lv[f8e3ec]Lv[f8e6ee]Lv[f8e6ee]Lv[00ff00]Lv[00ff00]Lv[f8e9ef]Lv[00ff00]Lv[00ff00]Lv[f8e9ef]Lv[f8ecf1]Lv[f8ecf1]Lv[f8ecf1]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f8f2f5]Lv[f8f2f5]Lv[f8f2f5]Lv[0000ff]Lv[f8f5f6]Lv[f8f5f6]Lv[f8f5f6]Lv[f8f5f6]Lv[ff0000]Lv[f8f8f8]Lv[f8f8f8]Lv[f8f8f8]Lv[ff0000]Lv[ff0000]Lv[f8f8f8]Lv[f8f8f8]Lv[ff0000]Lv[f8f0f3]Lv[ff0000]Lv[f8f0f3]Lv[f8e8ef]Lv[ff0000]Lv[ff0000]Lv[f8e8ef]Lv[f8e1ea]Lv[f8e1ea]Lv[f8e1ea]Lv[0000ff]Lv[f8d9e6]Lv[f8d9e6]Lv[f8d9e6]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f8c9de]Lv[f8c9de]Lv[f8c9de]Lv[f8c9de]Lv[f8c1d9]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f8bad4]Lv[f8bad4]Lv[f8bad4]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f8b2d0]Lv[f8b2d0]Lv[f8aacb]Lv[ff0000]Lv[f8aacb]Lv[f8aacb]Lv[f8a2c7]Lv[ff0000]Lv[ff0000]Lv[f8a2c7]Lv[f89bc2]Lv[ff0000]Lv[f89bc2]Lv[ff0000]Lv[f893bf]Lv[f893bf]Lv[ff0000]Lv[f893bf]Lv[f88bba]Lv[f88bba]Lv[f88bba]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f88bba]Lv[f88bba]Lv[f890bd]Lv[00ff00]Lv[00ff00]Lv[00ff00]Lv[f895c0]Lv[f895c0]Lv[f895c0]Lv[f895c0]Lv[f89ac2]Lv[f89ac2]Lv[f89ac2]Lv[00ff00]Lv[f89ec4]Lv[f89ec4]Lv[f89ec4]Lv[f89ec4]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f8a3c7]Lv[f8a8ca]Lv[f8a8ca]Lv[ff0000]Lv[ff0000]Lv[f8adcd]Lv[f8adcd]Lv[ff0000]Lv[ff0000]Lv[f8b3d0]Lv[f8b3d0]Lv[f8b3d0]Lv[ff0000]Lv[f8b8d3]Lv[f8b8d3]Lv[f8b8d3]Lv[ff0000]Lv[ff0000]Lv[f8bdd6]Lv[f8bdd6]Lv[f8bdd6]Lv[b0a0a0]Lv[b0a0a0]Lv[776e6e]Lv[f8c1d8]Lv[f8c6db]Lv[f8c6db]Lv[f8c6db]Lv[00ff00]Lv[f8cbde]Lv[f8cbde]Lv[f8cbde]Lv[f8cbde]Lv"
  ],
  replacements: [
    makeReplacementGradient(["#69dc7d", "#07d499", "#038988", "#07d499", "#69dc7d"], 500),
    makeReplacementGradient(["#781581", "#f306ae", "#ff6299"], 500),
    makeReplacementGradient(["#ff8040", "#ffff00", "#ff8040"], 200)
  ],
  rCounter: 0,
  baseCounter: 0
};
var line1Grade = "";
var line2Grade = "";
var line3Grade = "";
var line4Grade = "";
var currentTheme2 = Theme2.None;
var Grades = [NoGrade, PastelGrade];
var LineGrades = [NewYearGrade];
var PartialThemes = [WolfEyesGrade, JellyFishGrade, NorthernLightsGrade, ValentinesGrade];
function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16)
  };
}
function rgbToTag(r, g, b) {
  const toHex = (v) => v.toString(16).padStart(2, "0");
  return `[${toHex(r)}${toHex(g)}${toHex(b)}]`;
}
function fadeBetween(a, b, steps) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const out = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const r = Math.round(ca.r + (cb.r - ca.r) * t);
    const g = Math.round(ca.g + (cb.g - ca.g) * t);
    const b2 = Math.round(ca.b + (cb.b - ca.b) * t);
    out.push(rgbToTag(r, g, b2));
  }
  return out;
}
function makeReplacementGradient(colors, stepsPerFade) {
  const result = [];
  for (let i = 0; i < colors.length - 1; i++) {
    const fade = fadeBetween(colors[i], colors[i + 1], stepsPerFade);
    result.push(...fade);
  }
  return result;
}
function animatePartialTheme(theme) {
  let gradeTemp = theme.base[theme.baseCounter];
  theme.baseCounter = theme.baseCounter < theme.base.length - 1 ? theme.baseCounter + 1 : 0;
  function applyColor(tag, colorIndex) {
    const frames = theme.replacements[colorIndex];
    if (!frames || frames.length === 0)
      return;
    gradeTemp = gradeTemp.replace(new RegExp(`\\[${tag}\\]`, "g"), () => {
      const rep = frames[theme.rCounter] ?? `[${tag}]`;
      theme.rCounter = theme.rCounter < frames.length - 1 ? theme.rCounter + 1 : 0;
      return rep;
    });
  }
  applyColor("ff0000", 0);
  applyColor("00ff00", 1);
  applyColor("0000ff", 2);
  return gradeTemp;
}
function setTheme2(theme) {
  currentTheme2 = theme;
  if (theme < Grades.length) {
    const grade2 = Grades[theme];
    currentGrade = typeof grade2 === "string" ? grade2 : "";
    return;
  }
  if (theme < Grades.length + LineGrades.length) {
    const group = LineGrades[theme - Grades.length];
    if (group) {
      if (typeof group[0] === "string")
        line1Grade = group[0];
      if (typeof group[1] === "string")
        line2Grade = group[1];
      if (typeof group[2] === "string")
        line3Grade = group[2];
      if (typeof group[3] === "string")
        line4Grade = group[3];
    }
    return;
  }
  const index = theme - Grades.length - LineGrades.length;
  const partial = PartialThemes[index];
  if (partial) {
    currentGrade = partial.base[0];
    partial.baseCounter = 0;
    partial.rCounter = 0;
  }
}
function grade() {
  let multGrade = "";
  if (currentTheme2 < Grades.length) {
    const shift = currentGrade.slice(-10);
    currentGrade = shift + currentGrade.slice(0, -10);
    for (let i = 0; i < 4; i++) {
      multGrade += currentGrade;
    }
  } else if (currentTheme2 < Grades.length + LineGrades.length) {
    const lines = LineGrades[currentTheme2 - Grades.length];
    line1Grade = lines[0] ?? "";
    line2Grade = lines[1] ?? "";
    line3Grade = lines[2] ?? "";
    line4Grade = lines[3] ?? "";
    const s1 = line1Grade.slice(0, 10);
    line1Grade = line1Grade.slice(10) + s1;
    const d1 = line1Grade.slice(0, 450);
    const s2 = line2Grade.slice(0, 10);
    line2Grade = line2Grade.slice(10) + s2;
    const d2 = line2Grade.slice(0, 450);
    const s3 = line3Grade.slice(0, 10);
    line3Grade = line3Grade.slice(10) + s3;
    const d3 = line3Grade.slice(0, 450);
    const s4 = line4Grade.slice(0, 10);
    line4Grade = line4Grade.slice(10) + s4;
    const d4 = line4Grade.slice(0, 450);
    multGrade = d1 + d2 + d3 + d4;
  } else {
    const themeIndex = currentTheme2 - Grades.length - LineGrades.length;
    const theme = PartialThemes[themeIndex];
    multGrade = animatePartialTheme(theme);
  }
  return Il2Cpp.string("[b]" + multGrade);
}

// text_gradient.ts
var Theme3;
(function(Theme5) {
  Theme5[Theme5["NoName"] = 0] = "NoName";
  Theme5[Theme5["Normal"] = 1] = "Normal";
  Theme5[Theme5["Pastel"] = 2] = "Pastel";
  Theme5[Theme5["NorthernLights"] = 3] = "NorthernLights";
  Theme5[Theme5["Valentines"] = 4] = "Valentines";
})(Theme3 || (Theme3 = {}));
var NoNameTxt = [
  "[f4e7fb]",
  "[f3e4f0]",
  "[f3e0e6]",
  "[f2dcdb]",
  "[f4d0cf]",
  "[f5c5c3]",
  "[f5bbbc]",
  "[eeb5c8]",
  "[e8aed5]",
  "[e0aade]",
  "[d7a9e2]",
  "[cea8e7]",
  "[c7aceb]",
  "[c6b7f1]",
  "[c4c2f7]",
  "[c4c2f7]",
  "[c6b7f1]",
  "[c7aceb]",
  "[cea8e7]",
  "[d7a9e2]",
  "[e0aade]",
  "[e8aed5]",
  "[eeb5c8]",
  "[f5bbbc]",
  "[f5c5c3]",
  "[f4d0cf]",
  "[f2dcdb]",
  "[f3e0e6]",
  "[f3e4f0]",
  "[f4e7fb]"
];
var NormText = [
  "[f6627c]",
  "[ea677f]",
  "[de6c82]",
  "[d27184]",
  "[c67687]",
  "[ba7b8a]",
  "[ae808d]",
  "[a3858f]",
  "[978a92]",
  "[8b8f95]",
  "[7f9498]",
  "[73999a]",
  "[679e9d]",
  "[5ba3a0]",
  "[5da69a]",
  "[60a995]",
  "[62ad8f]",
  "[65b08a]",
  "[67b384]",
  "[69b67e]",
  "[6cba79]",
  "[6ebd73]",
  "[70c06d]",
  "[73c368]",
  "[75c762]",
  "[78ca5d]",
  "[7acd57]",
  "[78ca5d]",
  "[75c762]",
  "[73c368]",
  "[70c06d]",
  "[6ebd73]",
  "[6cba79]",
  "[69b67e]",
  "[67b384]",
  "[65b08a]",
  "[62ad8f]",
  "[60a995]",
  "[5da69a]",
  "[5ba3a0]",
  "[679e9d]",
  "[73999a]",
  "[7f9498]",
  "[8b8f95]",
  "[978a92]",
  "[a3858f]",
  "[ae808d]",
  "[ba7b8a]",
  "[c67687]",
  "[d27184]",
  "[de6c82]",
  "[ea677f]",
  "[f6627c]"
];
var PastelTxt = [
  "[abffa6]",
  "[a7feae]",
  "[a3feb6]",
  "[9ffdbe]",
  "[9bfdc7]",
  "[97fccf]",
  "[93fcd7]",
  "[8ffbdf]",
  "[8ff6e3]",
  "[8ff2e7]",
  "[8eedea]",
  "[8ee8ee]",
  "[8ee3f2]",
  "[8edff6]",
  "[8ddaf9]",
  "[8dd5fd]",
  "[8ed0fd]",
  "[90cbfe]",
  "[91c6fe]",
  "[93c0fe]",
  "[94bbfe]",
  "[96b6ff]",
  "[97b1ff]",
  "[9faafe]",
  "[a6a4fd]",
  "[ae9dfc]",
  "[b596fb]",
  "[bd8ffa]",
  "[c489f9]",
  "[cc82f8]",
  "[d286f7]",
  "[d88af6]",
  "[de8ef5]",
  "[e492f5]",
  "[e996f4]",
  "[ef9af3]",
  "[f59ef2]",
  "[fba2f1]",
  "[f0afe6]",
  "[e4bddc]",
  "[d9cad1]",
  "[cdd7c6]",
  "[c2e4bb]",
  "[b6f2b1]",
  "[abffa6]"
];
var NorthernLightsTxt = [
  "[106cb2]",
  "[1075ad]",
  "[107fa7]",
  "[0f88a2]",
  "[0f919c]",
  "[0f9a97]",
  "[0fa491]",
  "[0fad8c]",
  "[0eb686]",
  "[0ebf81]",
  "[0ec27f]",
  "[0ebe82]",
  "[0ebb85]",
  "[0eb787]",
  "[0eb38a]",
  "[0daf8c]",
  "[0dab8f]",
  "[0da892]",
  "[0da494]",
  "[0da097]",
  "[12a88c]",
  "[17b081]",
  "[1cb876]",
  "[21c06a]",
  "[26c75f]",
  "[2bcf54]",
  "[30d749]",
  "[35df3e]",
  "[3ae733]",
  "[3be733]",
  "[36e03f]",
  "[32d94b]",
  "[2dd157]",
  "[29ca63]",
  "[24c26e]",
  "[20bb7a]",
  "[1bb486]",
  "[17ac92]",
  "[12a59e]",
  "[109b93]",
  "[0f9188]",
  "[0d887d]",
  "[0b7e72]",
  "[0a7467]",
  "[086a5c]",
  "[066051]",
  "[055746]",
  "[034d3b]",
  "[034a3d]",
  "[044e4a]",
  "[065157]",
  "[075564]",
  "[095971]",
  "[0a5d7e]",
  "[0c618b]",
  "[0d6498]",
  "[0f68a5]",
  "[106cb2]"
];
var ValentinesTxt = [
  "[d26a76]",
  "[d6777f]",
  "[da8489]",
  "[de9092]",
  "[e29d9c]",
  "[e6aaa5]",
  "[e9b7ae]",
  "[edc3b8]",
  "[f1d0c1]",
  "[f5ddcb]",
  "[f9ead4]",
  "[fdf7dd]",
  "[fff9e1]",
  "[fff2df]",
  "[ffebdd]",
  "[ffe3db]",
  "[ffdcd9]",
  "[ffd4d7]",
  "[ffcdd5]",
  "[ffc6d3]",
  "[ffbed1]",
  "[ffb7cf]",
  "[ffafcd]",
  "[ffa8cb]",
  "[fca2c6]",
  "[f99cc1]",
  "[f696bb]",
  "[f390b6]",
  "[f08ab1]",
  "[ed85ac]",
  "[ea7fa6]",
  "[e779a1]",
  "[e4739c]",
  "[e16d97]",
  "[de6792]",
  "[de6792]",
  "[e16d97]",
  "[e4739c]",
  "[e779a1]",
  "[ea7fa6]",
  "[ec85ac]",
  "[ef8cb1]",
  "[f292b6]",
  "[f598bb]",
  "[f79ec1]",
  "[faa4c6]",
  "[fdaacb]",
  "[fdb1cd]",
  "[fdb8cf]",
  "[fec0d1]",
  "[fec7d3]",
  "[feced5]",
  "[fed5d7]",
  "[feddd9]",
  "[fee4db]",
  "[ffebdd]",
  "[fff2df]",
  "[fff9e1]",
  "[fdf7dd]",
  "[f9ead4]",
  "[f5ddcb]",
  "[f1d0c1]",
  "[edc3b8]",
  "[e9b7ae]",
  "[e6aaa5]",
  "[e29d9c]",
  "[de9092]",
  "[da8489]",
  "[d6777f]",
  "[d26a76]"
];
var currentTheme3 = Theme3.NoName;
var Gradients = [
  NoNameTxt,
  NormText,
  PastelTxt,
  NorthernLightsTxt,
  ValentinesTxt
];
function setTheme3(theme) {
  currentTheme3 = theme;
}
function textGrad() {
  const themedTxtGrad = Gradients[currentTheme3];
  if (themedTxtGrad)
    return themedTxtGrad;
  return ["ffffff"];
}

// theme_selector.ts
var Theme4;
(function(Theme5) {
  Theme5[Theme5["WolfEyes"] = 0] = "WolfEyes";
  Theme5[Theme5["JellyFish"] = 1] = "JellyFish";
  Theme5[Theme5["NorthernLights"] = 2] = "NorthernLights";
  Theme5[Theme5["Valentines"] = 3] = "Valentines";
  Theme5[Theme5["Size"] = 4] = "Size";
})(Theme4 || (Theme4 = {}));
function setOverallTheme(index) {
  switch (index) {
    // Pastel Name + WolfEyes Grade + Pastel Text Gradient
    case 0:
      setTheme(Theme.NoName);
      setTheme2(Theme2.None);
      setTheme3(Theme3.NoName);
      break;
    // Pastel Name + Pastel Grade + Pastel Text Gradient
    case 1:
      setTheme(Theme.Pastel);
      setTheme2(Theme2.JellyFish);
      setTheme3(Theme3.Pastel);
      break;
    // Steal Name + No Grade + Normal Text Gradient
    case 2:
      setTheme(Theme.NorthernLights);
      setTheme2(Theme2.NorthernLights);
      setTheme3(Theme3.NorthernLights);
      break;
    case 3:
      setTheme(Theme.Valentines);
      setTheme2(Theme2.None);
      setTheme3(Theme3.Valentines);
  }
}
function textEnum(index) {
  switch (index) {
    case 0:
      return Il2Cpp.string("Wolf Eyes");
    case 1:
      return Il2Cpp.string("Jelly Fish");
    case 2:
      return Il2Cpp.string("Northern Lights");
    case 3:
      return Il2Cpp.string("Valentines");
  }
  return Il2Cpp.string("unavailable");
}

// chat_input.ts
var AssemblyCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
var ChatInput = AssemblyCSharp.image.class("ChatInput");
var mscorlibImage = Il2Cpp.domain.assembly("mscorlib").image;
var StringClass = mscorlibImage.class("System.String");
var PhotonView = AssemblyCSharp.image.class("PhotonView");
var PhotonNetwork = AssemblyCSharp.image.class("PhotonNetwork");
var PhotonTargets = AssemblyCSharp.image.class("PhotonTargets");
var UnityCore = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var GameObject = UnityCore.image.class("UnityEngine.GameObject");
var SystemObject = Il2Cpp.corlib.class("System.Object");
function run() {
  hookStart();
  hookSetTextColor();
  hookBlockHowling();
  hookBlockJoinMessage();
  hookSendChatMessage();
  hookSendHowlMessage();
}
function hookStart() {
  const start = ChatInput.method("Start");
  start.implementation = function() {
    this.method("Start").invoke();
    this.field("characters").value = Il2Cpp.array(StringClass, []);
  };
}
function hookSendHowlMessage() {
  const howlMsg = ChatInput.method("Send_Howl_Message");
  howlMsg.implementation = function(target) {
    this.field("player_ID").value = Il2Cpp.string(name().toString().replaceAll('"', ""));
    this.method("Send_Howl_Message").invoke(target);
  };
}
function hookSendChatMessage() {
  const chat = ChatInput.method("SendChatMessage").overload("System.String", "PhotonMessageInfo");
  chat.implementation = function(text, msgInfo) {
    chat.invoke(text, msgInfo);
  };
}
function hookSetTextColor() {
  const removeCE = "[/u][/i][/sup][/sub][/s][/b]";
  const Set_Text_Color = ChatInput.method("Set_Text_Color");
  Set_Text_Color.implementation = function(player_flag, text) {
    const typedText = text.toString().replaceAll('"', "");
    if (mod_BannerChatOn) {
      BannerMessage(typedText);
      return Il2Cpp.string("");
    }
    if (mod_StealName) {
      const players = PhotonNetwork.method("get_otherPlayers").invoke();
      const stealPlayer = players.get(randomIntGenerator(0, players.length - 1));
      const stealName = stealPlayer.method("get_name").invoke().toString().replaceAll('"', "");
      return Il2Cpp.string(`${stealName}: [ffffff]${typedText}`);
    }
    const displayName = name().toString().replaceAll('"', "");
    const gradientText = gradientTxt(typedText).toString().replaceAll('"', "");
    const tailText = tail().toString().replaceAll('"', "");
    return Il2Cpp.string(`${removeCE}${displayName} [/b]${gradientText}${tailText}`);
  };
}
function hookBlockHowling() {
  const Net_Wolf_Howl = ChatInput.method("Net_Wolf_Howl");
  Net_Wolf_Howl.implementation = function(_howl_player) {
  };
}
function hookBlockJoinMessage() {
  const Send_Join_Msg = ChatInput.method("Send_Join_Message");
  Send_Join_Msg.implementation = function(_name) {
  };
}
function BannerMessage(text, onlyme = false) {
  const me2 = GameObject.method("FindWithTag").invoke(Il2Cpp.string("Player"));
  const myTransform = me2.method("get_transform").invoke();
  const myTransformRoot = myTransform.method("get_root").invoke();
  const myView = myTransformRoot.method("GetComponent").inflate(PhotonView).invoke();
  const msg = gradientTxt(text).toString().replaceAll('"', "");
  const chatArgsArray = Il2Cpp.array(SystemObject, [
    Il2Cpp.string(msg)
  ]);
  if (onlyme) {
    const rpc2 = myView.method("RPC").overload("System.String", "PhotonPlayer", "System.Object[]");
    const myPhotonPlayer = PhotonNetwork.method("get_player").invoke();
    rpc2.invoke(Il2Cpp.string("Net_Show_Hunter"), myPhotonPlayer, chatArgsArray);
    return;
  }
  const rpc = myView.method("RPC").overload("System.String", "PhotonTargets", "System.Object[]");
  const allTargets = PhotonTargets.field("All").value;
  for (let i = 0; i < 5; i++) {
    rpc.invoke(Il2Cpp.string("Net_Show_Hunter"), allTargets, chatArgsArray);
  }
}
var gradientIdx = 0;
function gradientTxt(origText) {
  let gradText = "";
  const gradArray = textGrad();
  for (const char of origText) {
    gradientIdx = gradientIdx < gradArray.length - 1 ? gradientIdx + 1 : 0;
    const entry = gradArray[gradientIdx];
    if (typeof entry === "string") {
      gradText += entry + char;
    }
  }
  return Il2Cpp.string(gradText);
}

// networking_peer.ts
var AsmCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
var NetworkingPeer = AsmCSharp.image.class("NetworkingPeer");
var PhotonPlayer = AsmCSharp.image.class("PhotonPlayer");
var masterClient = false;
var meID;
var me;
var networking_peer;
function run2() {
  hookAddNewPlayer();
  hookLocalCleanup();
}
function hookAddNewPlayer() {
  const addNewPlayer = NetworkingPeer.method("AddNewPlayer");
  addNewPlayer.implementation = function(ID, player) {
    this.method("AddNewPlayer").invoke(ID, player);
    me = this.method("get_LocalPlayer").invoke();
    const myID = me.method("get_ID").invoke();
    meID = myID;
    const currentMasterID = this.method("get_mMasterClientId").invoke();
    if (myID !== currentMasterID) {
      this.method("SetMasterClient").invoke(myID, true);
      masterClient = true;
    }
    networking_peer = this;
  };
}
function hookLocalCleanup() {
  const onCleanUp = NetworkingPeer.method("LocalCleanupAnythingInstantiated");
  onCleanUp.implementation = function(destroyInstGO) {
  };
}

// player_howl.ts
var AsmCSharp2 = Il2Cpp.domain.assembly("Assembly-CSharp");
var howl = AsmCSharp2.image.class("Player_Howl");
var PhotonView2 = AsmCSharp2.image.class("PhotonView");
var PhotonPlayer2 = AsmCSharp2.image.class("PhotonPlayer");
var Unity = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var GameObject2 = Unity.image.class("UnityEngine.GameObject");
var Vector3 = Unity.image.class("UnityEngine.Vector3");
var SendMsgOptions = Unity.image.class("UnityEngine.SendMessageOptions");
var SystemObject2 = Il2Cpp.corlib.class("System.Object");
function run3() {
  hookSearchFamily();
}
var howling;
function hookSearchFamily() {
  const search = howl.method("Search_Family");
  search.implementation = function() {
    const wolves = GameObject2.method("FindGameObjectsWithTag").invoke(Il2Cpp.string("EnemyWolf"));
    const me2 = GameObject2.method("FindWithTag").invoke(Il2Cpp.string("Player"));
    if (!me2)
      return;
    const chatInput = GameObject2.method("Find").invoke(Il2Cpp.string("Chat Input"));
    for (let i = 0; i < wolves.length; i++) {
      const wolf2 = wolves.get(i);
      const wolfView = wolf2.method("GetComponent").inflate(PhotonView2).invoke();
      const myView = this.field("_PhotonView").value;
      const myPos = me2.method("get_gameObject").invoke().method("get_transform").invoke().method("get_position").invoke();
      const vec = Vector3.alloc().unbox();
      vec.field("x").value = myPos.field("x").value;
      vec.field("y").value = myPos.field("y").value * 10;
      vec.field("z").value = myPos.field("z").value;
      const boxedVec = vec.box();
      const paramArray = Il2Cpp.array(SystemObject2, [boxedVec]);
      myView.method("RPC").overload("System.String", "PhotonPlayer", "System.Object[]").invoke(Il2Cpp.string("Net_Call_ON"), wolfView.method("get_owner").invoke(), paramArray);
      if (chatInput) {
        const ownerId = wolfView.field("ownerId").value;
        const player = PhotonPlayer2.method("Find").invoke(ownerId);
        chatInput.method("SendMessage").overload("System.String", "System.Object", "UnityEngine.SendMessageOptions").invoke(Il2Cpp.string("Send_Howl_Message"), player, SendMsgOptions.field("DontRequireReceiver").value);
      }
    }
  };
}

// control_animals.ts
var controlAnimals = ["None", "Weak Animals: ", "Attack Animals: ", "Black Tiger", "Snow Guardian", "Monster Insect", "Xenokarce", "Demon"];
var Animal;
(function(Animal2) {
  Animal2[Animal2["None"] = 0] = "None";
  Animal2[Animal2["WeakAnimals"] = 1] = "WeakAnimals";
  Animal2[Animal2["AttackAnimals"] = 2] = "AttackAnimals";
  Animal2[Animal2["BlackTiger"] = 3] = "BlackTiger";
  Animal2[Animal2["SnowGuardian"] = 4] = "SnowGuardian";
  Animal2[Animal2["Monster_Insect"] = 5] = "Monster_Insect";
  Animal2[Animal2["Xenokarce"] = 6] = "Xenokarce";
  Animal2[Animal2["Demon"] = 7] = "Demon";
  Animal2[Animal2["Size"] = 8] = "Size";
})(Animal || (Animal = {}));
function getControlAnimalName(animal) {
  if (animal < controlAnimals.length) {
    return controlAnimals[animal];
  }
  return "N/A";
}
var currentControlAnimal = Animal.None;
function setControlAnimal(animal) {
  currentControlAnimal = animal;
}
var selectedAnimal;
function resetAnimal() {
  selectedAnimal = null;
}
var AsmCSharp3 = Il2Cpp.domain.assembly("Assembly-CSharp").image;
var PhotonNetwork2 = AsmCSharp3.class("PhotonNetwork");
var Unity2 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var GameObject3 = Unity2.image.class("UnityEngine.GameObject");
var Texture = AsmCSharp3.class("Player_Texture");
var AnimationModule = Il2Cpp.domain.assembly("UnityEngine.AnimationModule");
var Animator = AnimationModule.image.class("UnityEngine.Animator");
var Tiger = AsmCSharp3.class("Attack_Animals_Tiger");
var SnowGuard = AsmCSharp3.class("Attack_Animals_Snow_Wolf_Guardian");
var MonsterInsect = AsmCSharp3.class("Monster_Insect");
var MonsterInsectState = MonsterInsect.nested("MONSTER_INSECT_STATE");
var WeakRemote = AsmCSharp3.class("Weak_Animals_Remote");
var WeakAnimals = AsmCSharp3.class("Weak_Animals");
var AttackRemote = AsmCSharp3.class("Attack_Animals_Remote");
var AttackAnimals = AsmCSharp3.class("Attack_Animals");
var Xenokarce = AsmCSharp3.class("Xenokarce");
var XenokarceState = Xenokarce.nested("XENORARCE_STATE");
var DemonImp = AsmCSharp3.class("Demon_Imp_Monster");
var DemonImpState = DemonImp.nested("DEMON");
var DemonStriker = AsmCSharp3.class("Demon_Striker");
var DemonStrikerState = DemonStriker.nested("DEMON");
var DemonTank = AsmCSharp3.class("Demon_Tank");
var DemonTankState = DemonTank.nested("DEMON");
function run4() {
  TigerHooks();
  WeakAnimalHooks();
  AttackAnimalHooks();
  SnowGuardHooks();
  MonsterInsectHooks();
  XenokarceHooks();
  DemonHooks();
}
function TigerHooks() {
  hookTigerBossUpdate();
  hookTigerBossDamage();
}
function SnowGuardHooks() {
  hookSnowGuardUpdate();
  hookSnowGuardDamage();
}
function MonsterInsectHooks() {
  hookMIDamage();
  hookMIUpdate();
}
function DemonHooks() {
  hookDemonImpUpdate();
  hookDemonImpDamage();
  hookDemonTankUpdate();
  hookDemonTankDamage();
  hookDemonStrikerUpdate();
  hookDemonStrikerDamage();
}
function XenokarceHooks() {
  hookSharkDamage();
  hookSharkUpdate();
}
function WeakAnimalHooks() {
  hookWeakDamage();
  hookWeakUpdate();
  hookWeakAnimalsRemoteUpdate();
}
function AttackAnimalHooks() {
  hookAttackDamage();
  hookAttackUpdate();
  hookAttackAnimalsRemoteUpdate();
}
function hookTigerBossUpdate() {
  const update = Tiger.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.BlackTiger) {
      const thisTigerAnimal = this.method("get_gameObject").invoke();
      const name2 = thisTigerAnimal.method("get_name").invoke().toString();
      if (selectedAnimal === null && name2.includes("Black Tiger")) {
        selectedAnimal = this;
      }
      if (selectedAnimal?.equals(this)) {
        if (transform !== void 0) {
          const tf = this.field("_transform").value;
          tf.method("set_position").invoke(transform.method("get_position").invoke());
          tf.method("set_rotation").invoke(transform.method("get_rotation").invoke());
          if (attacking) {
            this.method("Set_Animation").invoke(this.field("attackAnimation").value.get(0), 1);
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
  damage.implementation = function(damage2) {
    if (selectedAnimal?.equals(this))
      return;
    this.method("Damage").invoke(damage2);
  };
}
function hookWeakAnimalsRemoteUpdate() {
  const update = WeakRemote.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.WeakAnimals) {
      const thisAnimal = this.field("weak_Animals").value;
      if (selectedAnimal?.equals(thisAnimal)) {
        const weakAnimView = this.field("_PhotonView").value;
        const me2 = PhotonNetwork2.method("get_player").invoke();
        weakAnimView.method("TransferOwnership").invoke(me2);
        this.field("isMaster").value = true;
        thisAnimal.field("isControll").value = true;
        return;
      }
    }
    this.method("Update").invoke();
  };
}
function hookWeakUpdate() {
  const update = WeakAnimals.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.WeakAnimals) {
      const thisWeakAnimal = this.method("get_gameObject").invoke();
      const name2 = thisWeakAnimal.method("get_name").invoke().toString();
      if (selectedAnimal === null && name2.includes(getWAName(selectedWeakAnimal).toString().replaceAll('"', ""))) {
        selectedAnimal = this;
      }
      if (selectedAnimal?.equals(this)) {
        if (transform !== void 0) {
          this.method("get_gameObject").invoke().method("get_transform").invoke().method("set_position").invoke(transform.method("get_position").invoke());
          this.method("get_gameObject").invoke().method("get_transform").invoke().method("set_rotation").invoke(transform.method("get_rotation").invoke());
          if (moveSpeed < 0.2) {
            this.method("Set_Animation").invoke(this.field("idleAnimation").value.get(0), 1);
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
function hookWeakDamage() {
  const damage = WeakAnimals.method("Damage");
  damage.implementation = function(damage2) {
    if (selectedAnimal?.equals(this))
      return;
    this.method("Damage").invoke(damage2);
  };
}
function hookAttackAnimalsRemoteUpdate() {
  const update = AttackRemote.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.AttackAnimals) {
      const thisAnimal = this.field("attack_Animals").value;
      if (selectedAnimal?.equals(thisAnimal)) {
        const attackAnimView = this.field("_PhotonView").value;
        const me2 = PhotonNetwork2.method("get_player").invoke();
        attackAnimView.method("TransferOwnership").invoke(me2);
        this.field("isMaster").value = true;
        thisAnimal.field("isControll").value = true;
        return;
      }
    }
    this.method("Update").invoke();
  };
}
function hookAttackUpdate() {
  const update = AttackAnimals.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.AttackAnimals) {
      const thisAttackAnimal = this.method("get_gameObject").invoke();
      const name2 = thisAttackAnimal.method("get_name").invoke().toString();
      if (selectedAnimal === null && name2.includes(getAAName(selectedAttackAnimal).toString().replaceAll('"', ""))) {
        selectedAnimal = this;
      }
      if (selectedAnimal?.equals(this)) {
        if (transform !== void 0) {
          this.method("get_gameObject").invoke().method("get_transform").invoke().method("set_position").invoke(transform.method("get_position").invoke());
          this.method("get_gameObject").invoke().method("get_transform").invoke().method("set_rotation").invoke(transform.method("get_rotation").invoke());
          if (attacking) {
            this.method("Set_Animation").invoke(this.field("attackAnimation").value, 1);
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
function hookAttackDamage() {
  const damage = AttackAnimals.method("Damage");
  damage.implementation = function(damage2) {
    if (selectedAnimal?.equals(this))
      return;
    this.method("Damage").invoke(damage2);
  };
}
function hookSnowGuardUpdate() {
  const update = SnowGuard.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.SnowGuardian) {
      const thisSnowGuardAnimal = this.method("get_gameObject").invoke();
      const name2 = thisSnowGuardAnimal.method("get_name").invoke().toString();
      if (selectedAnimal === null && name2.includes("Snow")) {
        selectedAnimal = this;
      }
      if (selectedAnimal?.equals(this)) {
        if (transform !== void 0) {
          const tf = this.field("_transform").value;
          tf.method("set_position").invoke(transform.method("get_position").invoke());
          tf.method("set_rotation").invoke(transform.method("get_rotation").invoke());
          if (attacking) {
            this.method("Set_Animation").invoke(this.field("attackAnimation").value.get(0), 1);
          } else if (howling) {
            this.method("Set_Animation").invoke(this.field("roarAnimation").value, 1);
          } else if (jumping) {
            this.method("Set_Animation").invoke(this.field("jumpAnimation").value, 1);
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
    this.method("Damage").invoke(1);
    this.method("Update").invoke();
  };
}
function hookSnowGuardDamage() {
  const damage = SnowGuard.method("Damage");
  damage.implementation = function(damage2) {
    if (selectedAnimal?.equals(this))
      return;
    this.method("Damage").invoke(damage2);
  };
}
function hookMIUpdate() {
  const update = MonsterInsect.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.Monster_Insect) {
      const thisMIAnimal = this.method("get_gameObject").invoke();
      const name2 = thisMIAnimal.method("get_name").invoke().toString();
      if (selectedAnimal === null && name2.includes(getMIName(selectedMIAnimal).toString().replaceAll('"', "").replaceAll("Hellgate/Monster_", ""))) {
        selectedAnimal = this;
        this.field("attackWaitTime").value = 0;
        this.field("attackTime").value = 0;
        this.field("walkWaitTime").value = 0;
        this.field("idleWaitTime").value = 0;
        this.field("roarTime").value = 0;
        this.field("tracking_time").value = 0;
      }
      if (selectedAnimal?.equals(this)) {
        if (transform !== void 0) {
          const go = this.method("get_gameObject").invoke();
          const tf = go.method("get_transform").invoke();
          tf.method("set_position").invoke(transform.method("get_position").invoke());
          tf.method("set_rotation").invoke(transform.method("get_rotation").invoke());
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
  damage.implementation = function(damage2) {
    if (selectedAnimal?.equals(this))
      return;
    this.method("Damage").invoke(damage2);
  };
}
function hookSharkUpdate() {
  const update = Xenokarce.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.Xenokarce) {
      const thisMIAnimal = this.method("get_gameObject").invoke();
      const name2 = thisMIAnimal.method("get_name").invoke().toString();
      const xenoName = getXenoName(selectedXenoAnimal).toString().replaceAll('"', "").replaceAll("Xenokarce/", "");
      const firstLetter = xenoName.substring(0, 1).toUpperCase();
      const remaining = xenoName.substring(1);
      if (selectedAnimal === null && name2.includes(firstLetter + remaining)) {
        selectedAnimal = this;
        this.field("attackWaitTime").value = 0;
        this.field("attackTime").value = 0;
        this.field("walkWaitTime").value = 0;
        this.field("idleWaitTime").value = 0;
        this.field("roarTime").value = 0;
        this.field("tracking_time").value = 0;
      }
      if (selectedAnimal?.equals(this)) {
        if (transform !== void 0) {
          const go = this.method("get_gameObject").invoke();
          const tf = go.method("get_transform").invoke();
          tf.method("set_position").invoke(transform.method("get_position").invoke());
          tf.method("set_rotation").invoke(transform.method("get_rotation").invoke());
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
  damage.implementation = function(damage2) {
    if (selectedAnimal?.equals(this))
      return;
    this.method("Damage").invoke(damage2);
  };
}
function hookDemonImpUpdate() {
  const update = DemonImp.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.Demon && selectedDemonAnimal == DemonAnimals.Imp) {
      const thisMIAnimal = this.method("get_gameObject").invoke();
      const name2 = thisMIAnimal.method("get_name").invoke().toString();
      if (selectedAnimal === null && name2.includes("Imp")) {
        selectedAnimal = this;
        this.field("attackWaitTime").value = 0;
        this.field("attackTime").value = 0;
        this.field("walkWaitTime").value = 0;
        this.field("idleWaitTime").value = 0;
        this.field("roarTime").value = 0;
        this.field("tracking_time").value = 0;
      }
      if (selectedAnimal?.equals(this)) {
        if (transform !== void 0) {
          const go = this.method("get_gameObject").invoke();
          const tf = go.method("get_transform").invoke();
          tf.method("set_position").invoke(transform.method("get_position").invoke());
          tf.method("set_rotation").invoke(transform.method("get_rotation").invoke());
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
  damage.implementation = function(damage2) {
    if (selectedAnimal?.equals(this))
      return;
    this.method("Damage").invoke(damage2);
  };
}
function hookDemonTankUpdate() {
  const update = DemonTank.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.Demon && selectedDemonAnimal == DemonAnimals.Tank) {
      const thisMIAnimal = this.method("get_gameObject").invoke();
      const name2 = thisMIAnimal.method("get_name").invoke().toString();
      if (selectedAnimal === null && name2.includes("Tank")) {
        selectedAnimal = this;
        this.field("attackWaitTime").value = 0;
        this.field("attackTime").value = 0;
        this.field("walkWaitTime").value = 0;
        this.field("idleWaitTime").value = 0;
        this.field("roarTime").value = 0;
        this.field("tracking_time").value = 0;
      }
      if (selectedAnimal?.equals(this)) {
        if (transform !== void 0) {
          const go = this.method("get_gameObject").invoke();
          const tf = go.method("get_transform").invoke();
          tf.method("set_position").invoke(transform.method("get_position").invoke());
          tf.method("set_rotation").invoke(transform.method("get_rotation").invoke());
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
  damage.implementation = function(damage2) {
    if (selectedAnimal?.equals(this))
      return;
    this.method("Damage").invoke(damage2);
  };
}
function hookDemonStrikerUpdate() {
  const update = DemonStriker.method("Update");
  update.implementation = function() {
    if (currentControlAnimal == Animal.Demon && selectedDemonAnimal == DemonAnimals.Striker) {
      const thisMIAnimal = this.method("get_gameObject").invoke();
      const name2 = thisMIAnimal.method("get_name").invoke().toString();
      if (selectedAnimal === null && name2.includes("Stri")) {
        selectedAnimal = this;
        this.field("attackWaitTime").value = 0;
        this.field("attackTime").value = 0;
        this.field("walkWaitTime").value = 0;
        this.field("idleWaitTime").value = 0;
        this.field("roarTime").value = 0;
        this.field("tracking_time").value = 0;
      }
      if (selectedAnimal?.equals(this)) {
        if (transform !== void 0) {
          const go = this.method("get_gameObject").invoke();
          const tf = go.method("get_transform").invoke();
          tf.method("set_position").invoke(transform.method("get_position").invoke());
          tf.method("set_rotation").invoke(transform.method("get_rotation").invoke());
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
  damage.implementation = function(damage2) {
    if (selectedAnimal?.equals(this))
      return;
    this.method("Damage").invoke(damage2);
  };
}

// mod_menu.ts
var AssemblyCSharp2 = Il2Cpp.domain.assembly("Assembly-CSharp");
var UnityCore2 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var MonoBehaviour = UnityCore2.image.class("UnityEngine.MonoBehaviour");
var PhotonViewCls = AssemblyCSharp2.image.class("PhotonView");
var Renderer = UnityCore2.image.class("UnityEngine.Renderer");
var PhysicsModule = Il2Cpp.domain.assembly("UnityEngine.PhysicsModule");
var Physics = PhysicsModule.image.class("UnityEngine.Physics");
var LayerMask = UnityCore2.image.class("UnityEngine.LayerMask");
var GUIClass = Il2Cpp.domain.assembly("UnityEngine.IMGUIModule").image.class("UnityEngine.GUI");
var RectClass = UnityCore2.image.class("UnityEngine.Rect");
var MasterJoinClass = AssemblyCSharp2.image.class("Master_Join");
var PhotonNetworkClass = AssemblyCSharp2.image.class("PhotonNetwork");
var onGUIMethod = MasterJoinClass.method("OnGUI");
function specificAnimalName() {
  if (selectedControlAnimal == Animal.WeakAnimals) {
    return getWAName(selectedWeakAnimal);
  }
  if (selectedControlAnimal == Animal.AttackAnimals) {
    return getAAName(selectedAttackAnimal);
  }
  if (selectedControlAnimal == Animal.Monster_Insect) {
    return getMIName(selectedMIAnimal);
  }
  if (selectedControlAnimal == Animal.Xenokarce) {
    return getXenoName(selectedXenoAnimal);
  }
  if (selectedControlAnimal == Animal.Demon) {
    return getDemonName(selectedDemonAnimal);
  }
  return "";
}
function convertHexToUnityRich(str) {
  str = str.replace(/\[-\]/g, "");
  str = str.replace(/\[b\]/gi, "<b>");
  str = str.replace(/\[i\]/gi, "<i>");
  str = str.replace(/\[u\]/gi, "<u>");
  str = str.replace(/\[\/b\]/gi, "</b>");
  str = str.replace(/\[\/i\]/gi, "</i>");
  str = str.replace(/\[\/u\]/gi, "</u>");
  let output = "";
  let currentColor = null;
  const regex = /\[([0-9A-Fa-f]{6})\]/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(str)) !== null) {
    const hex = match[1];
    const index = match.index;
    output += str.substring(lastIndex, index);
    if (currentColor !== null) {
      output += "</color>";
    }
    output += `<color=#${hex}>`;
    currentColor = hex;
    lastIndex = regex.lastIndex;
  }
  output += str.substring(lastIndex);
  if (currentColor !== null) {
    output += "</color>";
  }
  return output;
}
function createRect(x, y, width, height) {
  const rect = RectClass.new().unbox();
  rect.method("set_x").invoke(x);
  rect.method("set_y").invoke(y);
  rect.method("set_width").invoke(width);
  rect.method("set_height").invoke(height);
  return rect;
}
function drawLabel(x, y, width, height, text) {
  GUIClass.method("Label", 2).invoke(createRect(x, y, width, height), Il2Cpp.string(text));
}
function drawButton(x, y, width, height, text) {
  GUIClass.method("set_color").invoke(getThemeButtonColor());
  const result = GUIClass.method("Button", 2).invoke(createRect(x, y, width, height), Il2Cpp.string(text));
  GUIClass.method("set_color").invoke(makeColor(1, 1, 1, 1));
  return result;
}
function drawToggle(x, y, width, height, current, text) {
  return GUIClass.method("Toggle", 3).invoke(createRect(x, y, width, height), current, Il2Cpp.string(text));
}
function drawSlider(x, y, width, height, current, min, max) {
  return GUIClass.method("HorizontalSlider", 4).invoke(createRect(x, y, width, height), current, min, max);
}
var ColorClass = UnityCore2.image.class("UnityEngine.Color");
function makeColor(r, g, b, a = 1) {
  const col = ColorClass.alloc().unbox();
  col.field("r").value = r;
  col.field("g").value = g;
  col.field("b").value = b;
  col.field("a").value = a;
  return col;
}
function getThemeButtonColor() {
  switch (selectedTheme) {
    case Theme4.WolfEyes:
      return makeColor(0.85, 0.7, 1, 1);
    // soft purple
    case Theme4.JellyFish:
      return makeColor(0.85, 0.7, 1, 1);
    // soft purple
    case Theme4.NorthernLights:
      return makeColor(0.47, 0.77, 0.57, 1);
    // soft green
    default:
      return makeColor(1, 1, 1, 1);
  }
}
var showSoloMenu = false;
var showControlMenu = false;
var showOthersMenu = false;
var gravityEnabled = true;
var selectedTheme = Theme4.JellyFish;
var selectedSpawn = 0;
var selectedClone = 0;
var selectedControlAnimal = 0;
var selectedWeakAnimal = 0;
var selectedMIAnimal = 0;
var selectedDemonAnimal = 0;
var selectedXenoAnimal = 0;
var selectedAttackAnimal = 0;
var selectedPlayer = 0;
var mod_BodySize = 0.45;
var mod_Speed = 50;
var mod_Gravity = 20;
var mod_BitePosEveryone = false;
var mod_Features = false;
var mod_LightningOn = false;
var mod_StealName = false;
var mod_Points = 99999;
var mod_Exp = 999999;
var mod_Multiple = 400;
var mod_JumpingOn = false;
var mod_BannerChatOn = false;
var mod_numSpawns = 0;
var topAnchor = 220;
var topAnchor2 = topAnchor + 40;
var spacing = 50;
var controlWidth = 120;
var controlHeight = 40;
var leftSoloMenu = 10;
var leftOthersMenu = controlWidth + 20;
var GUIMatrixClass = Il2Cpp.domain.assembly("UnityEngine.IMGUIModule").image.class("UnityEngine.GUI");
var Matrix4x4Class = UnityCore2.image.class("UnityEngine.Matrix4x4");
var Vector3Class = UnityCore2.image.class("UnityEngine.Vector3");
var guiEnabled = true;
function createMenu() {
  hookGUILayout();
  onGUIMethod.implementation = function() {
    if (guiEnabled !== GUIClass.method("get_enabled").invoke()) {
      guiEnabled = GUIClass.method("get_enabled").invoke();
    }
    GUIClass.method("set_enabled").invoke(true);
    const scale = 1.3;
    const vec = Vector3Class.alloc().unbox();
    vec.field("x").value = scale;
    vec.field("y").value = scale;
    vec.field("z").value = 1;
    const matrix = Matrix4x4Class.method("Scale").invoke(vec);
    GUIMatrixClass.method("set_matrix").invoke(matrix);
    this.method("OnGUI").invoke();
    drawBanWarningButton();
    drawSoloMenuToggle();
    if (!showSoloMenu) {
      drawControlMenuToggle();
    }
    drawOthersMenuToggle();
  };
}
function drawBanWarningButton() {
  const rect = createRect(1e3, 10, controlWidth / 2, controlHeight);
  const label = Il2Cpp.string("Ban Msg Warning");
  if (GUIClass.method("Button", 2).invoke(rect, label)) {
    BannerMessage("Infinity is banned! Point ban: +08    Android: Unlimited stats      IOS: 250 stats (each)");
  }
}
function drawSoloMenuToggle() {
  const rect = createRect(leftSoloMenu, topAnchor, controlWidth, controlHeight);
  showSoloMenu = GUIClass.method("Toggle", 3).invoke(rect, showSoloMenu, Il2Cpp.string("  My Menu"));
  if (showSoloMenu) {
    showControlMenu = false;
    showOthersMenu = false;
    drawSoloMenu();
  }
}
function drawControlMenuToggle() {
  const rect = createRect(leftSoloMenu, topAnchor2, controlWidth, controlHeight);
  showControlMenu = GUIClass.method("Toggle", 3).invoke(rect, showControlMenu, Il2Cpp.string("  Control Menu"));
  if (showControlMenu) {
    showSoloMenu = false;
    showOthersMenu = false;
    drawControlMenu();
  }
}
function drawOthersMenuToggle() {
  const rect = createRect(leftOthersMenu, topAnchor, controlWidth, controlHeight);
  showOthersMenu = GUIClass.method("Toggle", 3).invoke(rect, showOthersMenu, Il2Cpp.string("  Others Menu"));
  if (showOthersMenu) {
    showSoloMenu = false;
    showControlMenu = false;
    drawOthersMenu();
  }
}
function drawSoloMenu() {
  const bodyLabelY = topAnchor + spacing;
  const bodySliderY = bodyLabelY + spacing * 0.5;
  drawLabel(leftSoloMenu, bodyLabelY, controlWidth, controlHeight + 20, `Body Size: ${mod_BodySize.toFixed(2)}`);
  mod_BodySize = drawSlider(leftSoloMenu, bodySliderY, controlWidth * 2, controlHeight, mod_BodySize, -20, 2.3);
  const speedLabelY = bodySliderY + spacing;
  const speedSliderY = speedLabelY + spacing * 0.5;
  drawLabel(leftSoloMenu, speedLabelY, controlWidth, controlHeight + 20, `Speed: ${mod_Speed.toFixed(2)}`);
  mod_Speed = drawSlider(leftSoloMenu, speedSliderY, controlWidth * 2, controlHeight, mod_Speed, 10, 200);
  const gravityToggleY = speedSliderY + spacing;
  gravityEnabled = drawToggle(leftSoloMenu, gravityToggleY, controlWidth, controlHeight, gravityEnabled, "  Gravity");
  mod_Gravity = gravityEnabled ? 20 : 0;
  const lightningToggleY = gravityToggleY + spacing;
  mod_LightningOn = drawToggle(leftSoloMenu, lightningToggleY, controlWidth, controlHeight, mod_LightningOn, "  Lightning");
  const jumpingToggleY = lightningToggleY + spacing;
  mod_JumpingOn = drawToggle(leftSoloMenu, jumpingToggleY, controlWidth, controlHeight, mod_JumpingOn, "  Jumping");
  const bannerChatToggleY = jumpingToggleY + spacing;
  mod_BannerChatOn = drawToggle(leftSoloMenu, bannerChatToggleY, controlWidth, controlHeight, mod_BannerChatOn, "  Banner Chat");
  const cloneLabelY = bannerChatToggleY + spacing * 1.25;
  const cloneSliderY = cloneLabelY + spacing * 0.75;
  drawLabel(leftSoloMenu, cloneLabelY, controlWidth * 2, controlHeight + 20, `Clone Type: ${getCloneName(selectedClone)}`);
  selectedClone = Math.round(drawSlider(leftSoloMenu, cloneSliderY, controlWidth * 2, controlHeight, selectedClone, 0, Clones.Size - 1));
  const cloneButtonY = cloneSliderY + spacing * 0.5;
  if (drawButton(leftSoloMenu, cloneButtonY, controlWidth, controlHeight, "Clone")) {
    spawnPet(getCloneName(selectedClone), 1, true);
  }
  const cloneEnableButtonY = cloneButtonY + spacing;
  if (drawButton(leftSoloMenu, cloneEnableButtonY, controlWidth, controlHeight, `${isEnabled ? "Disable" : "Enable"}`)) {
    cloneControl();
  }
  const themeLabelY = cloneEnableButtonY + spacing * 1.25;
  const themeSliderY = themeLabelY + spacing * 0.75;
  drawLabel(leftSoloMenu, themeLabelY, controlWidth * 2, controlHeight + 20, `Theme: ${textEnum(selectedTheme)}`);
  selectedTheme = Math.round(drawSlider(leftSoloMenu, themeSliderY, controlWidth * 2, controlHeight, selectedTheme, 0, Theme4.Size - 1));
  const themeButtonY = themeSliderY + spacing * 0.5;
  if (drawButton(leftSoloMenu, themeButtonY, controlWidth, controlHeight, "Set Theme")) {
    setOverallTheme(selectedTheme);
  }
}
function drawControlMenu() {
  const controlSliderY = topAnchor2 + spacing;
  const controlWeakAttackY = controlSliderY + spacing * 0.75;
  let controlLabelY = controlSliderY + spacing * 0.75;
  selectedControlAnimal = Math.round(drawSlider(leftSoloMenu, controlSliderY, controlWidth * 3, controlHeight, selectedControlAnimal, Animal.None, Animal.Size - 1));
  if (selectedControlAnimal == Animal.WeakAnimals) {
    controlLabelY = controlWeakAttackY + spacing * 0.75;
    selectedWeakAnimal = Math.round(drawSlider(leftSoloMenu, controlWeakAttackY, controlWidth * 3, controlHeight, selectedWeakAnimal, 0, WeakAnimals2.Size - 1));
  }
  if (selectedControlAnimal == Animal.AttackAnimals) {
    controlLabelY = controlWeakAttackY + spacing * 0.75;
    selectedAttackAnimal = Math.round(drawSlider(leftSoloMenu, controlWeakAttackY, controlWidth * 3, controlHeight, selectedAttackAnimal, 0, AttackAnimals2.Size - 1));
  }
  if (selectedControlAnimal == Animal.Monster_Insect) {
    controlLabelY = controlWeakAttackY + spacing * 0.75;
    selectedMIAnimal = Math.round(drawSlider(leftSoloMenu, controlWeakAttackY, controlWidth * 3, controlHeight, selectedMIAnimal, 0, MIAnimals.Size - 1));
  }
  if (selectedControlAnimal == Animal.Xenokarce) {
    controlLabelY = controlWeakAttackY + spacing * 0.75;
    selectedXenoAnimal = Math.round(drawSlider(leftSoloMenu, controlWeakAttackY, controlWidth * 3, controlHeight, selectedXenoAnimal, 0, XenoAnimals.Size - 1));
  }
  if (selectedControlAnimal == Animal.Demon) {
    controlLabelY = controlWeakAttackY + spacing * 0.75;
    selectedDemonAnimal = Math.round(drawSlider(leftSoloMenu, controlWeakAttackY, controlWidth * 3, controlHeight, selectedDemonAnimal, 0, DemonAnimals.Size - 1));
  }
  drawLabel(leftSoloMenu, controlLabelY, controlWidth * 3, controlHeight + 20, `${getControlAnimalName(selectedControlAnimal)} ${specificAnimalName()}`);
  let controlButtonY = controlLabelY + spacing * 0.5;
  if (drawButton(leftSoloMenu, controlButtonY, controlWidth, controlHeight, "Use")) {
    resetAnimal();
    setControlAnimal(selectedControlAnimal);
    const layer = wolf.method("get_gameObject").invoke().method("get_layer").invoke();
    Physics.method("IgnoreLayerCollision", 3).invoke(layer, LayerMask.method("NameToLayer").invoke(Il2Cpp.string("Animal")), true);
    mod_BodySize = 0;
    switch (selectedControlAnimal) {
      case Animal.WeakAnimals:
        spawnPet(getWAName(selectedWeakAnimal), 1);
        break;
      case Animal.AttackAnimals:
        spawnPet(getAAName(selectedAttackAnimal), 1);
        break;
      case Animal.BlackTiger:
        spawnPet(getSpawnName(Spawns.Tiger_Boss), 1);
        break;
      case Animal.SnowGuardian:
        spawnPet(getSpawnName(Spawns.Snow_Boss), 1);
        break;
      case Animal.Monster_Insect:
        spawnPet(getMIName(selectedMIAnimal), 1);
        break;
      case Animal.Xenokarce:
        spawnPet(getXenoName(selectedXenoAnimal), 1);
        break;
      case Animal.Demon:
        spawnPet(getDemonName(selectedDemonAnimal), 1);
        break;
      default:
        Physics.method("IgnoreLayerCollision", 3).invoke(layer, LayerMask.method("NameToLayer").invoke(Il2Cpp.string("Animal")), false);
        mod_BodySize = 1;
    }
  }
}
function drawOthersMenu() {
  const pointsLabelY = topAnchor + spacing;
  const pointsSliderY = pointsLabelY + spacing * 0.5;
  drawLabel(leftOthersMenu, pointsLabelY, controlWidth, controlHeight + 20, `Points: ${mod_Points}`);
  const pointsRaw = drawSlider(leftOthersMenu, pointsSliderY, controlWidth * 2, controlHeight, mod_Points, 0, 99999);
  mod_Points = parseFloat(pointsRaw.toFixed(2));
  const expLabelY = pointsSliderY + spacing;
  const expSliderY = expLabelY + spacing * 0.5;
  drawLabel(leftOthersMenu, expLabelY, controlWidth, controlHeight + 20, `Exp: ${mod_Exp}`);
  const expRaw = drawSlider(leftOthersMenu, expSliderY, controlWidth * 2, controlHeight, mod_Exp, 0, 999999);
  mod_Exp = parseFloat(expRaw.toFixed(2));
  const multLabelY = expSliderY + spacing;
  const multSliderY = multLabelY + spacing * 0.5;
  const pointsTotal = mod_Multiple * mod_Points;
  const expTotal = mod_Multiple * mod_Exp;
  const pointsLabel = pointsTotal > 1e7 ? pointsTotal.toExponential(2) : pointsTotal.toFixed(2);
  const expLabel = expTotal > 1e7 ? expTotal.toExponential(2) : expTotal.toFixed(2);
  drawLabel(leftOthersMenu, multLabelY, controlWidth * 3, controlHeight + 20, `Mult: ${mod_Multiple} Points: ${pointsLabel} Exp: ${expLabel}`);
  const multRaw = drawSlider(leftOthersMenu, multSliderY, controlWidth * 2, controlHeight, mod_Multiple, 0, 4e3);
  mod_Multiple = parseFloat(multRaw.toFixed(0));
  const everyoneToggleY = multSliderY + spacing * 1.2;
  mod_BitePosEveryone = drawToggle(leftOthersMenu, everyoneToggleY, controlWidth, controlHeight, mod_BitePosEveryone, "  Everyone Pos");
  const FeaturesToggleY = multSliderY + spacing * 1.2;
  mod_Features = drawToggle(leftOthersMenu + controlWidth, FeaturesToggleY, controlWidth, controlHeight, mod_Features, "  Give Features");
  const spawnLabelY = everyoneToggleY + spacing * 1.25;
  const spawnSliderY = spawnLabelY + spacing * 0.75;
  drawLabel(leftOthersMenu, spawnLabelY, controlWidth * 2, controlHeight + 20, `Pet: ${getSpawnName(selectedSpawn)}`);
  selectedSpawn = Math.round(drawSlider(leftOthersMenu, spawnSliderY, controlWidth * 2, controlHeight, selectedSpawn, 0, Spawns.Size - 1));
  const spawnButtonY = spawnSliderY + spacing * 0.7;
  if (drawButton(leftOthersMenu, spawnButtonY, controlWidth, controlHeight, "Spawn")) {
    spawnPet(getSpawnName(selectedSpawn), 1);
  }
  const numNSpawnsLabelY = spawnButtonY + spacing * 1.25;
  const numNSpawnsSliderY = numNSpawnsLabelY + spacing * 0.75;
  drawLabel(leftOthersMenu, numNSpawnsLabelY, controlWidth * 2, controlHeight + 20, `# Spawns: ${mod_numSpawns}`);
  mod_numSpawns = Math.round(drawSlider(leftOthersMenu, numNSpawnsSliderY, controlWidth * 2, controlHeight, mod_numSpawns, 0, 30));
  const playerLabelY = numNSpawnsSliderY + spacing * 0.75;
  const playerSliderY = playerLabelY + spacing * 0.75;
  const players = PhotonNetworkClass.method("get_otherPlayers").invoke();
  drawLabel(leftOthersMenu, playerLabelY, controlWidth * 2, controlHeight + 20, `Player Name: ${players.length > 0 && selectedPlayer <= players.length - 1 ? convertHexToUnityRich(players.get(selectedPlayer).toString()).replaceAll("'", "") : "Not Loaded"}`);
  selectedPlayer = Math.round(drawSlider(leftOthersMenu, playerSliderY, controlWidth * 2, controlHeight, selectedPlayer, 0, players.length - 1));
  const playerButtonY = playerSliderY + spacing * 1.2;
  if (drawButton(leftOthersMenu, playerButtonY, controlWidth, controlHeight, "LevelReload")) {
    networking_peer.method("SendDestroyOfAll").invoke();
  }
}
function hookGUILayout() {
  const GUILayout = MonoBehaviour.method("set_useGUILayout");
  GUILayout.implementation = function(value) {
    this.method("set_useGUILayout").invoke(true);
  };
}

// chat_participant.ts
var AssemblyCSharp3 = Il2Cpp.domain.assembly("Assembly-CSharp");
var UnityCore3 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var Vector32 = UnityCore3.image.class("UnityEngine.Vector3");
var HUDCheckClass = AssemblyCSharp3.image.class("HUDText_Parent_Check");
var HUDText = AssemblyCSharp3.image.class("HUDText");
var ChatParticipant = AssemblyCSharp3.image.class("ChatParticipant");
var isStart = false;
function run5() {
  hookStart2();
  hookSetHUDText();
  hookSetHUDGrade();
  hookGradeCheck();
}
function hookStart2() {
  const start = ChatParticipant.method("Start");
  start.implementation = function() {
    this.method("Start").invoke();
    isStart = true;
    this.method("Set_hudText_Grade").invoke(Il2Cpp.string("Lv11"));
  };
}
function hookSetHUDText() {
  const Set_hudText_ADD = ChatParticipant.method("Set_hudText_ADD");
  Set_hudText_ADD.implementation = function(_ID2) {
    const mText = this.field("mText").value;
    const ColorClass3 = UnityCore3.image.class("UnityEngine.Color");
    const color = ColorClass3.new().unbox();
    color.field("r").value = 1;
    color.field("g").value = 1;
    color.field("b").value = 1;
    color.field("a").value = 1;
    const displayName = "";
    mText.method("Add").invoke(Il2Cpp.string(`${displayName}`), color, 86400);
  };
}
function hookSetHUDGrade() {
  const Set_hudText_Grade = ChatParticipant.method("Set_hudText_Grade");
  Set_hudText_Grade.implementation = function(_Grade) {
    const gradeText = grade().toString().replaceAll('"', "");
    this.method("Set_hudText_Grade").invoke(Il2Cpp.string(gradeText));
  };
}
function hookGradeCheck() {
  HUDCheckClass.method("IsValidString").implementation = function(input) {
    return true;
  };
}

// player_wolf_new.ts
var AsmCSharp4 = Il2Cpp.domain.assembly("Assembly-CSharp");
var Player_Wolf = AsmCSharp4.image.class("Player_Wolf");
var Guardian = AsmCSharp4.image.class("Attack_Animals_Snow_Wolf_Guardian");
var Texture2 = AsmCSharp4.image.class("Player_Texture");
var Unity3 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var Object2 = Unity3.image.class("UnityEngine.Object");
var Vector33 = Unity3.image.class("UnityEngine.Vector3");
var PhysicsModule2 = Il2Cpp.domain.assembly("UnityEngine.PhysicsModule");
var SphereCollider = PhysicsModule2.image.class("UnityEngine.SphereCollider");
var Time = Il2Cpp.domain.assembly("UnityEngine.CoreModule").image.class("UnityEngine.Time");
var SystemObject3 = Il2Cpp.corlib.class("System.Object");
var SystemBoolean = Il2Cpp.corlib.class("System.Boolean");
var wolf;
var texture;
var transform;
var moveSpeed;
var attacking;
var jumping;
var gradeTimer = 0;
var gradeInterval = 0.15;
var Instantiate = Object2.method("Instantiate").overload("UnityEngine.Object", "UnityEngine.Vector3", "UnityEngine.Quaternion");
function run6() {
  hookStart3();
  hookUpdate();
  hookDamage();
  hookAttackOn();
}
function hookAttackOn() {
  const attackOn = Player_Wolf.method("AttackON");
  attackOn.implementation = function() {
    if (mod_JumpingOn) {
      jumping = true;
      this.method("JumpOn").invoke();
      jumping = false;
    }
    if (mod_LightningOn) {
      this.method("AttackON_Lighting").invoke();
    }
    if (!mod_JumpingOn && !mod_LightningOn) {
      this.method("AttackON").invoke();
    }
  };
}
function hookStart3() {
  const start = Player_Wolf.method("Start");
  start.implementation = function() {
    this.method("Start").invoke();
    const myGO = this.method("get_gameObject").invoke();
    const colliders = myGO.method("GetComponentsInChildren", 0).inflate(SphereCollider).invoke();
  };
}
function hookUpdate() {
  const update = Player_Wolf.method("Update");
  update.implementation = function() {
    this.field("XWOLF").value = true;
    this.field("level_move").value = 1500;
    this.field("eat_spped").value = 500;
    this.field("body_size").value = mod_BodySize;
    this.field("gravity").value = mod_Gravity;
    this.field("runSpeed").value = mod_Speed;
    this.field("hp").value = 0;
    const me2 = this.method("get_gameObject").invoke();
    texture = me2.method("GetComponentInChildren").inflate(Texture2).invoke();
    wolf = this;
    moveSpeed = this.field("moveSpeed").value;
    attacking = this.field("attack_flag").value;
    const dt = Time.method("get_deltaTime").invoke();
    gradeTimer += dt;
    if (gradeTimer >= gradeInterval) {
      gradeTimer = 0;
      const chatPart = me2.method("GetComponentInChildren").inflate(ChatParticipant).invoke();
      if (chatPart) {
        chatPart.method("Set_hudText_Grade").invoke(Il2Cpp.string("Lv13"));
      }
    }
    this.method("Update").invoke();
  };
}
function hookDamage() {
  const damage = Player_Wolf.method("Damage");
  damage.implementation = function(damage2) {
  };
}

// button_pet.ts
var AssemblyCSharp4 = Il2Cpp.domain.assembly("Assembly-CSharp");
var CharState = AssemblyCSharp4.image.class("CharacterState");
var UnityCore4 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var GameObjectClass = UnityCore4.image.class("UnityEngine.GameObject");
var PhotonNetworkClass2 = AssemblyCSharp4.image.class("PhotonNetwork");
var PhotonView3 = AssemblyCSharp4.image.class("PhotonView");
var ButtonPetClass = AssemblyCSharp4.image.class("Button_Pet");
var cloneStorage = [];
var buttonInstance;
var isEnabled = false;
function run7() {
  hookUpdate2();
  hookButtonPetFlag();
}
function spawnPet(prefabName, amount, clone = false) {
  const player = GameObjectClass.method("FindWithTag").invoke(Il2Cpp.string("Player"));
  if (!player)
    return;
  const transform2 = player.method("get_transform").invoke();
  const playerPosition = transform2.method("get_position").invoke();
  const playerRotation = transform2.method("get_rotation").invoke();
  if (clone) {
    cloneStorage.push(wolf);
    buttonInstance.field("pet_tiger").value = PhotonNetworkClass2.method("Instantiate").invoke(prefabName, playerPosition, playerRotation, 0);
    cloneStorage.at(cloneStorage.length - 1)?.method("set_enabled").invoke(isEnabled);
    return;
  }
  for (let i = 0; i < amount; i++) {
    buttonInstance.field("pet_tiger").value = PhotonNetworkClass2.method("Instantiate").invoke(prefabName, playerPosition, playerRotation, 0);
  }
}
function cloneControl() {
  isEnabled = !isEnabled;
  for (const clone of cloneStorage) {
    clone.field("_characterState").value = CharState.field("Attack").value;
    clone.method("set_enabled").invoke(isEnabled);
  }
}
var Spawns;
(function(Spawns2) {
  Spawns2[Spawns2["Pet_Tiger"] = 0] = "Pet_Tiger";
  Spawns2[Spawns2["Ratkin_Boss"] = 1] = "Ratkin_Boss";
  Spawns2[Spawns2["Tiger_Boss"] = 2] = "Tiger_Boss";
  Spawns2[Spawns2["Wild_Boss"] = 3] = "Wild_Boss";
  Spawns2[Spawns2["Mnt_Boss"] = 4] = "Mnt_Boss";
  Spawns2[Spawns2["Snow_Boss"] = 5] = "Snow_Boss";
  Spawns2[Spawns2["Arcane_Crab"] = 6] = "Arcane_Crab";
  Spawns2[Spawns2["Arcane_Shark"] = 7] = "Arcane_Shark";
  Spawns2[Spawns2["Demon_Tank"] = 8] = "Demon_Tank";
  Spawns2[Spawns2["Demon_Imp"] = 9] = "Demon_Imp";
  Spawns2[Spawns2["Demon_Striker"] = 10] = "Demon_Striker";
  Spawns2[Spawns2["Monster_Insect"] = 11] = "Monster_Insect";
  Spawns2[Spawns2["Monster_Juggernaut"] = 12] = "Monster_Juggernaut";
  Spawns2[Spawns2["Monster_Slug"] = 13] = "Monster_Slug";
  Spawns2[Spawns2["Size"] = 14] = "Size";
})(Spawns || (Spawns = {}));
function getSpawnName(index) {
  switch (index) {
    case 0:
      return Il2Cpp.string("kid tiger_new");
    case 1:
      return Il2Cpp.string("Ratkin/Ratkin_WarlordSkeleton");
    case 2:
      return Il2Cpp.string("Black Tiger_new");
    case 3:
      return Il2Cpp.string("Wild Wolf Guardian");
    case 4:
      return Il2Cpp.string("Mountain Wolf Guardian");
    case 5:
      return Il2Cpp.string("Snow Guardian");
    case 6:
      return Il2Cpp.string("Xenokarce/xenokarce");
    case 7:
      return Il2Cpp.string("Xenokarce/pistriptere");
    case 8:
      return Il2Cpp.string("WolfAndDino/Demon_Tank");
    case 9:
      return Il2Cpp.string("WolfAndDino/Demon_Imp");
    case 10:
      return Il2Cpp.string("WolfAndDino/Demon_Striker");
    case 11:
      return Il2Cpp.string("Hellgate/Monster_Insect");
    case 12:
      return Il2Cpp.string("Hellgate/Monster_Juggernaut");
    case 13:
      return Il2Cpp.string("Hellgate/Monster_Slug");
  }
  return Il2Cpp.string("");
}
var Clones;
(function(Clones2) {
  Clones2[Clones2["Snow"] = 0] = "Snow";
  Clones2[Clones2["Mountain"] = 1] = "Mountain";
  Clones2[Clones2["Wild"] = 2] = "Wild";
  Clones2[Clones2["Akita"] = 3] = "Akita";
  Clones2[Clones2["Border_Collie"] = 4] = "Border_Collie";
  Clones2[Clones2["Bull_Terrior"] = 5] = "Bull_Terrior";
  Clones2[Clones2["BullDog"] = 6] = "BullDog";
  Clones2[Clones2["Corgi"] = 7] = "Corgi";
  Clones2[Clones2["Dalmation"] = 8] = "Dalmation";
  Clones2[Clones2["Doberman"] = 9] = "Doberman";
  Clones2[Clones2["Golden_Retriever"] = 10] = "Golden_Retriever";
  Clones2[Clones2["Husky"] = 11] = "Husky";
  Clones2[Clones2["JR_Terrior"] = 12] = "JR_Terrior";
  Clones2[Clones2["Lab"] = 13] = "Lab";
  Clones2[Clones2["PitBull"] = 14] = "PitBull";
  Clones2[Clones2["Pug"] = 15] = "Pug";
  Clones2[Clones2["Sheperd"] = 16] = "Sheperd";
  Clones2[Clones2["Toy_Terrior"] = 17] = "Toy_Terrior";
  Clones2[Clones2["Mecha0"] = 18] = "Mecha0";
  Clones2[Clones2["Mecha1"] = 19] = "Mecha1";
  Clones2[Clones2["Mecha2"] = 20] = "Mecha2";
  Clones2[Clones2["Mecha3"] = 21] = "Mecha3";
  Clones2[Clones2["Size"] = 22] = "Size";
})(Clones || (Clones = {}));
function getCloneName(index) {
  switch (index) {
    case 0:
      return Il2Cpp.string("1 Wolf 0 Player");
    case 1:
      return Il2Cpp.string("0 Wolf 2 Player");
    case 2:
      return Il2Cpp.string("2 Wolf 3 Player");
    case 3:
      return Il2Cpp.string("WildDig_Akita_Player");
    case 4:
      return Il2Cpp.string("WildDig_Border_Collie_Player");
    case 5:
      return Il2Cpp.string("WildDig_Bull_Terrier_Player");
    case 6:
      return Il2Cpp.string("WildDig_Bulldog_Player");
    case 7:
      return Il2Cpp.string("WildDig_Corgi_Player");
    case 8:
      return Il2Cpp.string("WildDig_Dalmatian_Player");
    case 9:
      return Il2Cpp.string("WildDig_Doberman_Player");
    case 10:
      return Il2Cpp.string("WildDig_G_Retriever_Player");
    case 11:
      return Il2Cpp.string("WildDig_Husky_Player");
    case 12:
      return Il2Cpp.string("WildDig_JR_Terrier_Player");
    case 13:
      return Il2Cpp.string("WildDig_Labrador_Player");
    case 14:
      return Il2Cpp.string("WildDig_Pitbull_Player");
    case 15:
      return Il2Cpp.string("WildDig_Pug_Player");
    case 16:
      return Il2Cpp.string("WildDig_Shepherd_Player");
    case 17:
      return Il2Cpp.string("WildDig_Toy_Terrier_Player");
    case 18:
      return Il2Cpp.string("4 Wolf 0 Player");
    case 19:
      return Il2Cpp.string("4 Wolf 1 Player");
    case 20:
      return Il2Cpp.string("4 Wolf 2 Player");
    case 21:
      return Il2Cpp.string("4 Wolf 3 Player");
  }
  return Il2Cpp.string("");
}
var WeakAnimals2;
(function(WeakAnimals3) {
  WeakAnimals3[WeakAnimals3["Squirrel"] = 0] = "Squirrel";
  WeakAnimals3[WeakAnimals3["BrownRabbit"] = 1] = "BrownRabbit";
  WeakAnimals3[WeakAnimals3["BlackChicken"] = 2] = "BlackChicken";
  WeakAnimals3[WeakAnimals3["FluffySheep"] = 3] = "FluffySheep";
  WeakAnimals3[WeakAnimals3["KudoAnt"] = 4] = "KudoAnt";
  WeakAnimals3[WeakAnimals3["Size"] = 5] = "Size";
})(WeakAnimals2 || (WeakAnimals2 = {}));
function getWAName(index) {
  switch (index) {
    case WeakAnimals2.Squirrel:
      return Il2Cpp.string("squirrel");
    case WeakAnimals2.BrownRabbit:
      return Il2Cpp.string("Rabbit Brown");
    case WeakAnimals2.BlackChicken:
      return Il2Cpp.string("Chicken Black");
    case WeakAnimals2.FluffySheep:
      return Il2Cpp.string("FluffySheep");
    case WeakAnimals2.KudoAnt:
      return Il2Cpp.string("KuduAntelope");
  }
  return Il2Cpp.string("");
}
var MIAnimals;
(function(MIAnimals2) {
  MIAnimals2[MIAnimals2["Insect"] = 0] = "Insect";
  MIAnimals2[MIAnimals2["Slug"] = 1] = "Slug";
  MIAnimals2[MIAnimals2["Jug"] = 2] = "Jug";
  MIAnimals2[MIAnimals2["Size"] = 3] = "Size";
})(MIAnimals || (MIAnimals = {}));
function getMIName(index) {
  switch (index) {
    case MIAnimals.Insect:
      return Il2Cpp.string("Hellgate/Monster_Insect");
    case MIAnimals.Jug:
      return Il2Cpp.string("Hellgate/Monster_Juggernaut");
    case MIAnimals.Slug:
      return Il2Cpp.string("Hellgate/Monster_Slug");
  }
  return Il2Cpp.string("");
}
var XenoAnimals;
(function(XenoAnimals2) {
  XenoAnimals2[XenoAnimals2["Xeno"] = 0] = "Xeno";
  XenoAnimals2[XenoAnimals2["Pistriptere"] = 1] = "Pistriptere";
  XenoAnimals2[XenoAnimals2["Caniathrox"] = 2] = "Caniathrox";
  XenoAnimals2[XenoAnimals2["Cephalonops"] = 3] = "Cephalonops";
  XenoAnimals2[XenoAnimals2["Size"] = 4] = "Size";
})(XenoAnimals || (XenoAnimals = {}));
function getXenoName(index) {
  switch (index) {
    case XenoAnimals.Caniathrox:
      return Il2Cpp.string("Xenokarce/caniathrox");
    case XenoAnimals.Cephalonops:
      return Il2Cpp.string("Xenokarce/cephalonops");
    case XenoAnimals.Pistriptere:
      return Il2Cpp.string("Xenokarce/pistriptere");
    case XenoAnimals.Xeno:
      return Il2Cpp.string("Xenokarce/xenokarce");
  }
  return Il2Cpp.string("");
}
var DemonAnimals;
(function(DemonAnimals2) {
  DemonAnimals2[DemonAnimals2["Imp"] = 0] = "Imp";
  DemonAnimals2[DemonAnimals2["Striker"] = 1] = "Striker";
  DemonAnimals2[DemonAnimals2["Tank"] = 2] = "Tank";
  DemonAnimals2[DemonAnimals2["Size"] = 3] = "Size";
})(DemonAnimals || (DemonAnimals = {}));
function getDemonName(index) {
  switch (index) {
    case DemonAnimals.Tank:
      return Il2Cpp.string("WolfAndDino/Demon_Tank");
    case DemonAnimals.Imp:
      return Il2Cpp.string("WolfAndDino/Demon_Imp");
    case DemonAnimals.Striker:
      return Il2Cpp.string("WolfAndDino/Demon_Striker");
  }
  return Il2Cpp.string("");
}
var AttackAnimals2;
(function(AttackAnimals3) {
  AttackAnimals3[AttackAnimals3["Rhino"] = 0] = "Rhino";
  AttackAnimals3[AttackAnimals3["Elephant"] = 1] = "Elephant";
  AttackAnimals3[AttackAnimals3["Giraffe"] = 2] = "Giraffe";
  AttackAnimals3[AttackAnimals3["Bison"] = 3] = "Bison";
  AttackAnimals3[AttackAnimals3["Bear"] = 4] = "Bear";
  AttackAnimals3[AttackAnimals3["Leopard"] = 5] = "Leopard";
  AttackAnimals3[AttackAnimals3["Bunny"] = 6] = "Bunny";
  AttackAnimals3[AttackAnimals3["Tiger"] = 7] = "Tiger";
  AttackAnimals3[AttackAnimals3["Crocodile"] = 8] = "Crocodile";
  AttackAnimals3[AttackAnimals3["BARGHEST"] = 9] = "BARGHEST";
  AttackAnimals3[AttackAnimals3["CERBERUS"] = 10] = "CERBERUS";
  AttackAnimals3[AttackAnimals3["CHIMERA"] = 11] = "CHIMERA";
  AttackAnimals3[AttackAnimals3["SNAKE"] = 12] = "SNAKE";
  AttackAnimals3[AttackAnimals3["MANTICORA"] = 13] = "MANTICORA";
  AttackAnimals3[AttackAnimals3["VAMPIRE"] = 14] = "VAMPIRE";
  AttackAnimals3[AttackAnimals3["Size"] = 15] = "Size";
})(AttackAnimals2 || (AttackAnimals2 = {}));
function getAAName(index) {
  switch (index) {
    case AttackAnimals2.Rhino:
      return Il2Cpp.string("rhino");
    case AttackAnimals2.Elephant:
      return Il2Cpp.string("Elephant");
    case AttackAnimals2.Giraffe:
      return Il2Cpp.string("Giraffe");
    case AttackAnimals2.Bison:
      return Il2Cpp.string("Bison");
    case AttackAnimals2.Bear:
      return Il2Cpp.string("Bear");
    case AttackAnimals2.Leopard:
      return Il2Cpp.string("Leopard");
    case AttackAnimals2.Bunny:
      return Il2Cpp.string("Bunny");
    case AttackAnimals2.Tiger:
      return Il2Cpp.string("Tiger");
    case AttackAnimals2.Crocodile:
      return Il2Cpp.string("Crocodile");
    case AttackAnimals2.BARGHEST:
      return Il2Cpp.string("BARGHEST");
    case AttackAnimals2.CERBERUS:
      return Il2Cpp.string("CERBERUS");
    case AttackAnimals2.CHIMERA:
      return Il2Cpp.string("CHIMERA");
    case AttackAnimals2.SNAKE:
      return Il2Cpp.string("GIANT_VIPER");
    case AttackAnimals2.MANTICORA:
      return Il2Cpp.string("MANTICORA");
    case AttackAnimals2.VAMPIRE:
      return Il2Cpp.string("VAMPIRE");
  }
  return Il2Cpp.string("");
}
function hookUpdate2() {
  const updateMethod = ButtonPetClass.method("Update");
  updateMethod.implementation = function() {
    if (!buttonInstance) {
      buttonInstance = this;
    }
    this.method("Update").invoke();
  };
}
function hookButtonPetFlag() {
  const flagMethod = ButtonPetClass.method("Button_Pet_Flag");
  flagMethod.implementation = function() {
    this.field("pet_tiger").value = NULL;
    this.method("Button_Pet_Flag").invoke();
  };
}

// input_id.ts
var AsmCSharp5 = Il2Cpp.domain.assembly("Assembly-CSharp");
var Input_ID = AsmCSharp5.image.class("Input_ID");
var _ID;
function run8() {
  hookOnSubmit();
  hookOnStart();
}
function hookOnStart() {
  const start = Input_ID.method("Start");
  start.implementation = function() {
    this.method("Start").invoke();
    const mInput = this.field("mInput").value;
    mInput.field("characterLimit").value = 500;
    _ID = mInput.field("mValue").value;
  };
}
function hookOnSubmit() {
  const onSubmit = Input_ID.method("OnSubmit");
  onSubmit.implementation = function() {
    const mInput = this.field("mInput").value;
    _ID = mInput.field("mValue").value;
    this.method("OnSubmit").invoke();
  };
}

// cell_player_list.ts
var AssemblyCSharp5 = Il2Cpp.domain.assembly("Assembly-CSharp");
var PhotonNetworkClass3 = AssemblyCSharp5.image.class("PhotonNetwork");
var PhotonPlayerClass = AssemblyCSharp5.image.class("PhotonPlayer");
var PhotonViewClass = AssemblyCSharp5.image.class("PhotonView");
var CellPlayerListClass = AssemblyCSharp5.image.class("Cell_Player_List");
var UnityCore5 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var ColorClass2 = UnityCore5.image.class("UnityEngine.Color");
var ListGeneric = Il2Cpp.domain.assembly("mscorlib").image.class("System.Collections.Generic.List`1");
var posList = [];
var banList = [];
function run9() {
  hookUpdate3();
  hookButtonFriend();
}
function clearList() {
  posList.length = 0;
}
function hookButtonFriend() {
  const buttonFriendMethod = CellPlayerListClass.method("Button_Friend");
  buttonFriendMethod.implementation = function() {
    const photonPlayer = this.field("player").value;
    const friendIcon = this.field("_UISprite_Friend").value;
    for (let i = 0; i < posList.length; i++) {
      if (posList[i]?.toString() === photonPlayer.toString()) {
        posList.splice(i, 1);
        return;
      }
    }
    posList.push(photonPlayer);
    if (!mod_Features) {
      setIconColor(friendIcon, "get_green");
    }
  };
}
function hookUpdate3() {
  const updateMethod = CellPlayerListClass.method("Update");
  updateMethod.implementation = function() {
    const friendIcon = this.field("_UISprite_Friend").value;
    const photonPlayer = this.field("player").value;
    setIconColor(friendIcon, "get_grey");
    for (const entry of posList) {
      if (entry?.toString() === photonPlayer.toString()) {
        setIconColor(friendIcon, !mod_Features ? "get_green" : "get_blue");
      }
    }
    for (const banned of banList) {
      if (banned === photonPlayer.toString()) {
        PhotonNetworkClass3.method("DestroyPlayerObjects").overload("PhotonPlayer").invoke(photonPlayer);
        setIconColor(friendIcon, "get_red");
      }
    }
    this.method("Update").invoke();
  };
}
function setIconColor(icon, colorGetter) {
  const color = ColorClass2.method(colorGetter).invoke();
  icon.method("set_color").invoke(color);
}
function inList(name2) {
  for (const entry of posList) {
    const entryName = entry?.method("get_name").invoke().toString().trim();
    if (entryName === name2) {
      return true;
    }
  }
  return false;
}

// rpc_damage.ts
var AsmCSharp6 = Il2Cpp.domain.assembly("Assembly-CSharp");
var RPC_Damage = AsmCSharp6.image.class("RPC_Damage");
var PhotonViewCls2 = AsmCSharp6.image.class("PhotonView");
var PhotonNetwork3 = AsmCSharp6.image.class("PhotonNetwork");
var PhotonTargets2 = AsmCSharp6.image.class("PhotonTargets");
var PhotonPlayer3 = AsmCSharp6.image.class("PhotonPlayer");
var Unity4 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var LayerMask2 = Unity4.image.class("UnityEngine.LayerMask");
var GameObject4 = Unity4.image.class("UnityEngine.GameObject");
var SystemObject4 = Il2Cpp.corlib.class("System.Object");
var SingleClass = Il2Cpp.corlib.class("System.Single");
var IntClass = Il2Cpp.corlib.class("System.Int32");
function isNull(obj) {
  if (!obj)
    return true;
  try {
    return obj.isNull();
  } catch {
    return true;
  }
}
function safeString(str) {
  if (!str)
    return "";
  try {
    return str.toString().trim();
  } catch {
    return "";
  }
}
function safeGetGameObject(self) {
  try {
    return self.method("get_gameObject").invoke();
  } catch {
    return null;
  }
}
function safeGetLayer(go) {
  if (!go || isNull(go))
    return null;
  try {
    return go.method("get_layer").invoke();
  } catch {
    return null;
  }
}
function getLayerByName(name2) {
  try {
    return LayerMask2.method("NameToLayer").invoke(Il2Cpp.string(name2));
  } catch {
    return null;
  }
}
function safePhotonViewFind(viewId) {
  try {
    const view = PhotonViewCls2.method("Find").invoke(viewId);
    if (!view || isNull(view))
      return null;
    return view;
  } catch {
    return null;
  }
}
function safeGetOwner(view) {
  if (!view || isNull(view))
    return null;
  try {
    return view.method("get_owner").invoke();
  } catch {
    return null;
  }
}
function safeRPC(view, methodName, target, args) {
  if (!view || isNull(view) || !target || isNull(target))
    return;
  try {
    const rpc = view.method("RPC");
    try {
      rpc.overload("System.String", "PhotonTargets", "System.Object[]").invoke(Il2Cpp.string(methodName), target, args);
      return;
    } catch (_) {
    }
    try {
      rpc.overload("System.String", "PhotonPlayer", "System.Object[]").invoke(Il2Cpp.string(methodName), target, args);
      return;
    } catch (_) {
    }
  } catch (e) {
  }
}
function newSingle(value) {
  const s = SingleClass.new();
  s.field("m_value").value = value;
  return s;
}
function newInt(value) {
  const i = IntClass.new();
  i.field("m_value").value = value;
  return i;
}
function makeObjectArray(items) {
  return Il2Cpp.array(SystemObject4, items);
}
function buildBannerYT() {
  const banner = Il2Cpp.string("[b][386641]\u22C6[3b6942]\uA673[3e6c42]\u2022[406e43]\u0329[437144]\u0329[467445]\u0359[497745]\u2745[4b7a46]*[4e7d47]\u0329[517f48]\u0329[548248]\u0359[578549]\u2027[59884a]\u0359 [5f8e4b]\u2027[62914c]\u0359[64934d]*[67964d]\u0329[6a994e]\u0329[729d55]\u0359[79a25c]\u2746 [88ab6b]\u0359[90af72]\u035B [9fb880]\u02DA[a6bc87]\u208A[aec08f]\u22C6 [bdc99d]H[c5cea4]a[ccd2ab]p[d4d6b2]p[dbdbb9]y [eae4c8]H[f2e8cf]o[efdfc8]l[ecd6c0]i[e9cdb9]d[e6c4b1]a[e3bbaa]y[e0b2a2]s[dda99b]! [d7978c]\u22C6[d48f85]\uA673[d1867d]\u2022[ce7d76]\u0329[cb746e]\u0329[c86b67]\u0359[c5625f]\u2745[c25958]*[bf5050]\u0329[bc4749]\u0329[ba4446]\u0359[b84244]\u2027[b63f41]\u0359 [b13a3c]\u2027[af3739]\u0359[ad3436]*[ab3234]\u0329[a92f31]\u0329[a72c2e]\u0359[a52a2c]\u2746 [a12426]\u0359[9e2224]\u035B [9a1c1e]\u02DA[981a1c]\u208A[961719]\u22C6 ~ " + name().toString().replaceAll('"', ""));
  return banner;
}
function buildBannerMnt() {
  const banner = Il2Cpp.string("[b][c5d1eb]\u22C6[c6d2ec]\uA673[c6d3ec]\u2022[c7d3ed]\u0329[c7d4ed]\u0329[c8d5ee]\u0359[c9d6ee]\u2745[c9d6ef]*[cad7ef]\u0329[cbd8f0]\u0329[cbd9f0]\u0359[ccd9f1]\u2027[ccdaf1]\u0359 [cedcf2]\u2027[cedcf3]\u0359[cfddf3]*[d0def4]\u0329[d0dff4]\u0329[d1dff5]\u0359[d1e0f5]\u2746 [cdddf0]\u0359[c8d9eb]\u035B [bed0e0]\u02DA[b9ccda]\u208A[b5c8d4]\u22C6 [abc0c9]C[a6bbc4]l[a1b7be]o[9cb3b8]n[97afb3]e[92abad]s[8da6a8]! [839e9d]\u22C6[7f9a97]\uA673[7a9691]\u2022[75928c]\u0329[708d86]\u0329[6b8981]\u0359[66857b]\u2745[638176]*[5f7d71]\u0329[5c796d]\u0329[587568]\u0359[557163]\u2027[526c5e]\u0359 [4b6455]\u2027[486050]\u0359[445c4b]*[415846]\u0329[3d5441]\u0329[3a503c]\u0359[374c38]\u2746 [30432e]\u0359[2d3f29]\u035B [263720]\u02DA[22331b]\u208A[1f2f16]\u22C6 ~ " + name().toString().replaceAll('"', ""));
  return banner;
}
function buildBannerEverything() {
  const banner = Il2Cpp.string("[b][4b992a]E[55a842]n[60b659]j[6ac571]o[75d389]y[7fe2a1]! [94ffd0]T[9df1b3]r[a7e495]a[b0d678]n[b9c85a]s[c2ba3d]f[ccad1f]o[d59f02]r[cf931f]m[c8883d], [bc7178]p[b56595]e[af59b2]t[a84ed0], [a03ddf]w[9e38d1]o[9c33c3]l[9a2eb6]f [96249a]f[941f8c]r[832b8e]i[713790]e[604392]n[4f5095]d[3e5c97]s[2c6899], [3686a7]& [6ca9be]f[86baca]i[a1ccd6]r[bcdde1]e[d7efed]. ~ " + name().toString().replaceAll('"', ""));
  return banner;
}
function hookSendDamage() {
  const sendDmg = RPC_Damage.method("Send_Damage");
  sendDmg.implementation = function(hunted) {
    const self = this;
    const selfGO = safeGetGameObject(self);
    const selfLayer = safeGetLayer(selfGO);
    const animalLayer = getLayerByName("Animal");
    if (selectedAnimal?.equals(this)) {
      return;
    }
    if (selfLayer !== null && animalLayer !== null && selfLayer === animalLayer) {
      this.method("Send_Damage").invoke(hunted);
      return;
    }
    const huntedTr = hunted.method("get_transform").invoke();
    const huntedRoot = huntedTr.method("get_root").invoke();
    const huntedView = huntedRoot.method("GetComponent").inflate(PhotonViewCls2).invoke();
    if (!huntedView || isNull(huntedView)) {
      this.method("Send_Damage").invoke(hunted);
      return;
    }
    const owner = huntedView.method("get_owner").invoke();
    const ownerName = safeString(owner.method("get_name").invoke());
    const viewID = newInt(huntedView.method("get_viewID").invoke());
    const bannerArgsArray = makeObjectArray([
      buildBannerYT()
    ]);
    const bannerMntArgsArray = makeObjectArray([
      buildBannerMnt()
    ]);
    const everythingArray = makeObjectArray([
      buildBannerEverything()
    ]);
    if (inList(ownerName)) {
      if (!mod_Features) {
        const exp = newSingle(mod_Exp);
        const point = newSingle(mod_Points);
        const argsArray = makeObjectArray([
          exp,
          point,
          Il2Cpp.string("Eating")
        ]);
        if (mod_BitePosEveryone) {
          for (let i = 0; i < mod_Multiple; i++) {
            safeRPC(huntedView, "Net_Last_Damage_Hunter", PhotonTargets2.field("Others").value, argsArray);
          }
        } else {
          for (let i = 0; i < mod_Multiple; i++) {
            safeRPC(huntedView, "Net_Last_Damage_Hunter", owner, argsArray);
          }
        }
        return;
      }
      const hunterRPCDmg = hunted.method("GetComponent").inflate(RPC_Damage).invoke();
      hunterRPCDmg.method("Show_Point").invoke(Il2Cpp.string("[b][abffa6]\u2727[a5feb1]\u02DA[9afdc8]\u0F18[95fcd4]\u22C6[8ffbdf]\uFF61[8ff2e7]\u02DA[8edff6]\u019B[8dd5fd]\u03C1[8fcefd]\u027E[91c7fe]\u0269[93bffe]c[95b8ff]\u0269[97b1ff]t[a4a5fd]\u10E7[bf8efa]\u02DA[cc82f8]\uFF61[d588f7]\u22C6[e895f4]\u0F18[f29cf2]\u02DA[fba2f1]\u2727"));
      const emptyArgsArray = makeObjectArray([]);
      if (mod_BitePosEveryone) {
        safeRPC(huntedView, "Net_Set_Pet_Flag", PhotonTargets2.field("All").value, emptyArgsArray);
        safeRPC(huntedView, "Net_Set_Fire_Wolf", PhotonTargets2.field("All").value, emptyArgsArray);
        safeRPC(huntedView, "Net_Set_Demon_Tank", PhotonTargets2.field("Others").value, emptyArgsArray);
      } else {
        safeRPC(huntedView, "Net_Set_Pet_Flag", owner, emptyArgsArray);
        safeRPC(huntedView, "Net_Set_Fire_Wolf", owner, emptyArgsArray);
        safeRPC(huntedView, "Net_Set_Ratkin_WarlordSkeleton", owner, emptyArgsArray);
        safeRPC(huntedView, "Net_Set_Ratkin_WarlordSkeleton", owner, emptyArgsArray);
        safeRPC(huntedView, "Net_Set_Ratkin_WarlordSkeleton", owner, emptyArgsArray);
        safeRPC(huntedView, "Net_Set_Demon_Tank", owner, emptyArgsArray);
        safeRPC(huntedView, "Net_Show_Hunter", owner, everythingArray);
      }
      return;
    }
    for (let i = 0; i < 100; i++) {
      this.method("Send_Damage").invoke(hunted);
    }
    this.method("Send_Damage").invoke(hunted);
  };
}
function hookNetDamage() {
  const netDmg = RPC_Damage.method("Net_Damage");
  netDmg.implementation = function(hunter, hunter_id, damage) {
    const self = this;
    const playerSendBack = safePhotonViewFind(hunter_id);
    if (!playerSendBack)
      return;
    const owner = safeGetOwner(playerSendBack);
    if (!owner || isNull(owner))
      return;
    const me2 = PhotonNetwork3.method("get_player").invoke();
    const dmgObj = newSingle(damage * 100);
    const viewID = newInt(hunter_id);
    const argsArray = makeObjectArray([
      hunter,
      viewID,
      dmgObj
    ]);
    const attacked = self.method("get_tag").invoke();
    const attackedString = self.method("get_name").invoke();
    const attackedTrim = attacked.toString().trim();
    if (selectedControlAnimal == Animal.BlackTiger) {
      if (attackedString.toString().includes("Tiger")) {
        return;
      }
    }
    if (selectedAnimal?.equals(self)) {
      return;
    }
    if (attackedTrim.includes("Animal") || attackedTrim.includes("Enemy")) {
      for (let i = 0; i < 10; i++) {
        this.method("Net_Damage").invoke(hunter, hunter_id, 2147483646);
      }
      return;
    }
    if (!owner.method("Equals").overload("PhotonPlayer").invoke(me2)) {
      for (let i = 0; i < 10; i++) {
        safeRPC(playerSendBack, "Net_Damage", owner, argsArray);
      }
    }
  };
}
function hookNetLastDamageHunter() {
  const netDmgHunter = RPC_Damage.method("Net_Last_Damage_Hunter");
  netDmgHunter.implementation = function(exp, point, tag) {
    this.method("Net_Last_Damage_Hunter").invoke(0, 100, tag);
  };
}
function hookUpdateInfo() {
  const updateInfo = RPC_Damage.method("Update_Info");
  updateInfo.implementation = function() {
    this.method("Update_Info").invoke();
    if (this.field("label_point").value !== NULL) {
      const pointLabel = this.field("label_point").value;
      pointLabel.method("set_text").invoke(Il2Cpp.string("\u019B\u03C1\u027E\u0269c\u0269t\u10E7"));
      const expLabel = this.field("ex_label_point").value;
      const existingTxt = expLabel.method("get_text").invoke();
      const newString = existingTxt.toString().replaceAll("EX:", name().toString() + "[f2f2f2]").replaceAll("/", "[00ff00]/[f2f2f2]").replaceAll('"', "");
      expLabel.method("set_text").invoke(Il2Cpp.string(newString));
    }
  };
}
function Start() {
  const start = RPC_Damage.method("Start");
  start.implementation = function() {
    this.method("Start").invoke();
  };
}
function Set_Damage() {
  const setDmg = RPC_Damage.method("Set_Damage");
  setDmg.implementation = function(dmg) {
    this.method("Set_Damage").invoke(2147483646);
  };
}
function run10() {
  Start();
  Set_Damage();
  hookSendDamage();
  hookNetDamage();
  hookNetLastDamageHunter();
  hookUpdateInfo();
}

// player_wolf_network.ts
var AsmCSharp7 = Il2Cpp.domain.assembly("Assembly-CSharp");
var PWN = AsmCSharp7.image.class("Player_Wolf_Network");
var PhotonNetwork4 = AsmCSharp7.image.class("PhotonNetwork");
var Unity5 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var Vector34 = Unity5.image.class("UnityEngine.Vector3");
var SendMsgOptions2 = Unity5.image.class("UnityEngine.SendMessageOptions");
function run11() {
  hookStart4();
  hookPhotonSerialzeView();
}
function hookStart4() {
  const start = PWN.method("Start");
  start.implementation = function() {
    this.method("Start").invoke();
    this.field("effect_wolf_fire_flag").value = 1;
    const wolf2 = this;
    const tag = wolf2.method("get_tag").invoke().toString().trim();
    const playerTag = Il2Cpp.string("Player").toString().trim();
    if (tag !== playerTag) {
      wolf2.method("set_tag").invoke(Il2Cpp.string("EnemyWolf"));
    }
  };
}
function hookPhotonSerialzeView() {
  const photonSerializeView = PWN.method("OnPhotonSerializeView");
  photonSerializeView.implementation = function(stream, info) {
    const myPlayer = this.field("controllerScript").value;
    const size = myPlayer.field("body_size").value;
    const photonPlayer = info.field("sender").value;
    const me2 = PhotonNetwork4.method("get_player").invoke();
    if (photonPlayer.method("Equals").overload("PhotonPlayer").invoke(me2)) {
      this.method("SendMessage").overload("System.String", "UnityEngine.SendMessageOptions").invoke(Il2Cpp.string("FrostStakes"), SendMsgOptions2.field("DontRequireReceiver").value);
    }
    this.method("OnPhotonSerializeView").invoke(stream, info);
  };
}

// respawn_animals.ts
var AsmCSharp8 = Il2Cpp.domain.assembly("Assembly-CSharp");
var RespawnAnm = AsmCSharp8.image.class("Respawn_Animals");
var PhotonView4 = AsmCSharp8.image.class("PhotonView");
var PhotonNetworkClass4 = AsmCSharp8.image.class("PhotonNetwork");
var Unity6 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var GameObject5 = Unity6.image.class("UnityEngine.GameObject");
var Quaternion = Unity6.image.class("UnityEngine.Quaternion");
var SystemObject5 = Il2Cpp.corlib.class("System.Object");
var SystemString = Il2Cpp.corlib.class("System.String");
var positions;
function run12() {
  hookStart5();
  hookCreateAnimals();
  hookUpdate4();
}
function hookStart5() {
  const start = RespawnAnm.method("Start");
  start.implementation = function() {
    this.field("respawn_prey_animals_check_time").value = 30;
    this.field("respawn_Fantasy_animals_check_time").value = 30;
    this.method("Start").invoke();
    positions = this.field("positions").value;
    const animalsPreyNaturallySpawn = Il2Cpp.array(SystemString, [
      // Il2Cpp.string("Dragon High"),
      // Il2Cpp.string("Snow Guardian"),
      Il2Cpp.string("Mountain Wolf Guardian"),
      Il2Cpp.string("Wild Wolf Guardian"),
      Il2Cpp.string("BARGHEST"),
      Il2Cpp.string("CERBERUS"),
      Il2Cpp.string("CHIMERA"),
      Il2Cpp.string("VAMPIRE"),
      Il2Cpp.string("MANTICORA")
      // Il2Cpp.string("Xenokarce/xenokarce"),
      // Il2Cpp.string("Black Tiger_new"),
    ]);
    const animalsFantNaturallySpawn = Il2Cpp.array(SystemString, [
      Il2Cpp.string("FluffySheep"),
      Il2Cpp.string("Pig")
    ]);
    this.field("prey_animals").value = animalsPreyNaturallySpawn;
    this.field("fantasy_animals").value = animalsFantNaturallySpawn;
  };
}
function hookCreateAnimals() {
  const createAnm = RespawnAnm.method("Create_Animals");
  createAnm.implementation = function(animalName, position) {
    PhotonNetworkClass4.method("Instantiate").invoke(animalName, position, Quaternion.method("get_identity").invoke(), 0);
  };
}
function hookUpdate4() {
  const update = RespawnAnm.method("Update");
  update.implementation = function() {
    this.field("prey_Animals_MAX_Count").value = mod_numSpawns;
    this.field("fantasy_Animals_Max_Count").value = Math.round(mod_numSpawns / 10);
    this.method("Update").invoke();
  };
}

// master_join.ts
var AsmCSharp9 = Il2Cpp.domain.assembly("Assembly-CSharp");
var Master_Join = AsmCSharp9.image.class("Master_Join");
var Unity7 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var Quaternion2 = Unity7.image.class("UnityEngine.Quaternion");
var joinObj;
function run13() {
  hookCreatePlayer();
}
function hookCreatePlayer() {
  const createPlayer = Master_Join.method("Create_Player");
  createPlayer.implementation = function() {
    if (!joinObj) {
      joinObj = this;
    }
    clearList();
    cloneStorage.length = 0;
    resetAnimal();
    if (positions == void 0 || positions.isNull() || positions.length === 0) {
      this.method("Create_Player").invoke();
      return;
    }
    let transform2 = positions.get(randomIntGenerator(0, positions.length - 1));
    const obj = this.method("Create_Object").invoke(Il2Cpp.string("1 Wolf 0 Player"), transform2);
    this.method("StartCoroutine").overload("System.Collections.IEnumerator").invoke(obj);
  };
}

// chatting.ts
var AssemblyCSharp6 = Il2Cpp.domain.assembly("Assembly-CSharp");
var RoomChat = AssemblyCSharp6.image.class("Chatting");
var PhotonNetwork5 = AssemblyCSharp6.image.class("PhotonNetwork");
var PhotonView5 = AssemblyCSharp6.image.class("PhotonView");
function run14() {
  hookGetMessages();
}
function hookGetMessages() {
  const onGetMessages = RoomChat.method("OnGetMessages");
  onGetMessages.implementation = function(channelName, senders, messages) {
    const self = this;
    const msgArray = new Il2Cpp.Array(messages);
    const raw = msgArray.get(0).toString().trim();
    const cleaned = raw.replace("[FF8A00]", "");
    const split = cleaned.split(": [-][FFFFFF]");
    const playerName = split[0];
    const text = split[1];
    if (text && text.length > 175) {
      if (typeof playerName === "string") {
        banPlayerByName(playerName);
        return;
      }
    }
    return self.method("OnGetMessages").invoke(channelName, senders, messages);
  };
}
function banPlayerByName(name2) {
  const players = PhotonNetwork5.method("get_otherPlayers").invoke();
  for (let i = 0; i < players.length; i++) {
    const player = players.get(i);
    const pname = player.method("get_name").invoke().toString().trim().replaceAll('"', "");
    if (pname === name2) {
      PhotonNetwork5.method("DestroyPlayerObjects").overload("PhotonPlayer").invoke(player);
    }
  }
}

// guardians.ts
var AsmCSharp10 = Il2Cpp.domain.assembly("Assembly-CSharp").image;
var mountain = AsmCSharp10.class("Attack_Animals_Mountain_Wolf_Guardian");
var snow = AsmCSharp10.class("Attack_Animals_Snow_Wolf_Guardian");
var wild = AsmCSharp10.class("Attack_Animals_Wild_Wolf_Guardian");
var dragon = AsmCSharp10.class("Attack_Animals_Dragon");
var tiger = AsmCSharp10.class("Attack_Animals_Tiger");
var xeno = AsmCSharp10.class("Xenokarce");
var demon_tank = AsmCSharp10.class("Demon_Tank");
var ratkin = AsmCSharp10.class("Player_RatkinWarlordSkeleton");
function run15() {
  MntUpdate();
  WildUpdate();
  DragonUpdate();
}
function MntUpdate() {
  mountain.method("Update").implementation = function() {
    this.field("health").value = -1;
    this.method("Damage").invoke(1);
    this.method("Update").invoke();
  };
}
function WildUpdate() {
  wild.method("Update").implementation = function() {
    this.field("health").value = -1;
    this.method("Damage").invoke(1);
    this.method("Update").invoke();
  };
}
function DragonUpdate() {
  dragon.method("Update").implementation = function() {
    this.field("health").value = -1;
    this.method("Damage").invoke(1);
    this.method("Update").invoke();
  };
}

// photon_network.ts
var AsmCSharp11 = Il2Cpp.domain.assembly("Assembly-CSharp");
var PhotonNetwork6 = AsmCSharp11.image.class("PhotonNetwork");
function run16() {
  hookLoadLvlStr();
  hookLoadLvlNum();
  hookLeaveRoom();
  hookJoinRoom1();
}
function hookLoadLvlStr() {
  const LoadLevel = PhotonNetwork6.method("LoadLevel").overload("System.String");
  LoadLevel.implementation = function(levelName) {
    BannerMessage("Someone tried kicking >> " + levelName, true);
  };
}
function hookLoadLvlNum() {
  const LoadLevel = PhotonNetwork6.method("LoadLevel").overload("System.Int32");
  LoadLevel.implementation = function(levelNumber) {
  };
}
function hookJoinRoom1() {
  const LoadLevel = PhotonNetwork6.method("JoinRoom").overload("System.String");
  LoadLevel.implementation = function(roomName) {
    this.method("JoinRoom").overload("System.String").invoke(roomName);
  };
}
function hookLeaveRoom() {
  const LoadLevel = PhotonNetwork6.method("LeaveRoom");
  LoadLevel.implementation = function(becomeInactive) {
  };
}

// photonView.ts
var AsmCSharp12 = Il2Cpp.domain.assembly("Assembly-CSharp");
var PhotonViewCls3 = AsmCSharp12.image.class("PhotonView");
var SystemObject6 = Il2Cpp.corlib.class("System.Object");
function run17() {
  hookMCSwitch();
  hookRPCTarget();
}
function hookMCSwitch() {
  const mcSwitch = PhotonViewCls3.method("OnMasterClientSwitched");
  mcSwitch.implementation = function(newMC) {
    if (networking_peer) {
      const me2 = networking_peer.method("get_LocalPlayer").invoke();
      if (!me2.method("Equals").overload("PhotonPlayer").invoke(newMC)) {
        networking_peer.method("SetMasterClient").invoke(me2.method("get_ID").invoke(), true);
      }
    }
  };
}
function hookRPCTarget() {
  const rpc = PhotonViewCls3.method("RPC").overload("System.String", "PhotonTargets", "System.Object[]");
  rpc.implementation = function(methodName, targets, parameters) {
    const paramArray = parameters;
    if (paramArray.length == 1) {
      const orig = paramArray.get(0);
      if (orig.toString().includes("WARNING")) {
        const paramObjArray = Il2Cpp.array(SystemObject6, [
          Il2Cpp.string("[b][ff0000][WARNING][ffffff][/b]" + orig.toString().split("]").at(1))
        ]);
        this.method("RPC").overload("System.String", "PhotonTargets", "System.Object[]").invoke(methodName, targets, paramObjArray);
        return;
      }
    }
    this.method("RPC").overload("System.String", "PhotonTargets", "System.Object[]").invoke(methodName, targets, parameters);
  };
}

// create_ratkin.ts
var AsmCSharp13 = Il2Cpp.domain.assembly("Assembly-CSharp").image;
var createratkin = AsmCSharp13.class("Create_Ratkin");
var ratkin2 = AsmCSharp13.class("Ratkin");
function run18() {
  hookCreatStart();
  hookCreat();
  hookUpdate5();
}
function hookCreatStart() {
  const createStart = createratkin.method("Create_Start");
  createStart.implementation = function(hour) {
  };
}
function hookCreat() {
  const create = createratkin.method("Create");
  create.implementation = function(time) {
  };
}
function hookUpdate5() {
  const update = ratkin2.method("Update");
  update.implementation = function() {
    this.field("health").value = -1;
    this.method("Damage").invoke(1);
  };
}

// button_menu.ts
var AssemblyCSharp7 = Il2Cpp.domain.assembly("Assembly-CSharp");
var Unity8 = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
var GameObjectClass2 = Unity8.image.class("UnityEngine.GameObject");
var ButtonMenu = AssemblyCSharp7.image.class("Button_Menu");
function run19() {
  hookUpdate6();
}
function hookUpdate6() {
  const update = ButtonMenu.method("Start");
  update.implementation = function() {
    const allGO = GameObjectClass2.method("FindObjectsOfType", 0).inflate(GameObjectClass2).invoke();
    for (const go of allGO) {
      const goLayer = go.method("get_layer").invoke();
    }
    this.method("Start").invoke();
  };
}

// index.ts
function randomIntGenerator(min, max) {
  const minValue = Math.ceil(min);
  const maxValue = Math.floor(max);
  return Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue;
}
console.log("[*] Script loaded. Waiting 10 seconds for Unity to stabilize...");
Il2Cpp.perform(() => {
  run19();
  run7();
  run();
  run5();
  createMenu();
  run14();
  run8();
  run6();
  run9();
  run3();
  run4();
  run2();
  run10();
  run11();
  run13();
  run16();
  run17();
  run15();
  run12();
  run18();
  setOverallTheme(0);
});
export {
  randomIntGenerator
};
