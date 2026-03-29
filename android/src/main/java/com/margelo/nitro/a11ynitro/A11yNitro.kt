package com.margelo.nitro.a11ynitro
  
import com.facebook.proguard.annotations.DoNotStrip

@DoNotStrip
class A11yNitro : HybridA11yNitroSpec() {
  override fun multiply(a: Double, b: Double): Double {
    return a * b
  }
}
