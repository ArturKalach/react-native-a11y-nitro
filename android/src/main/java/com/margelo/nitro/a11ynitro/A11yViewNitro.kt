package com.margelo.nitro.a11ynitro

import android.view.ViewGroup
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.proguard.annotations.DoNotStrip

@DoNotStrip
class A11yViewNitro(context: ThemedReactContext) : HybridA11yViewNitroSpec() {
  override val view: ViewGroup = A11yNitroViewWrapper(context)

  override var isOptimisticEnabled: Boolean = true;

  override var accessibilityStateHandler: ((reason: String, state: A11yState) -> A11yState)? = null
  override var accessibilityValueHandler: ((reason: String) -> String)? = null
}
