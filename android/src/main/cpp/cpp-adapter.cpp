#include <jni.h>
#include "a11ynitroOnLoad.hpp"

JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM* vm, void*) {
  return margelo::nitro::a11ynitro::initialize(vm);
}
