package com.margelo.nitro.a11ynitro

import android.view.View
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.proguard.annotations.DoNotStrip

@DoNotStrip
class A11yViewNitro(context: ThemedReactContext) : HybridA11yViewNitroSpec() {
    override val view: View = View(context)

    override var onScreenReaderFocus: () -> Unit = {}
    override var onScreenReaderBlur: () -> Unit = {}
    override var onKeyboardFocus: () -> Unit = {}
    override var onKeyboardBlur: () -> Unit = {}
    override var focusGroupIdentifier: String = ""
    override var tintColor: String = ""
}
