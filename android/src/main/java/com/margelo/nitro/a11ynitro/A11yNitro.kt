package com.margelo.nitro.a11ynitro

import android.content.Context
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityManager
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.NitroModules

internal object A11yNitroConfig {
    var optimisticStateEnabled: Boolean = true
}

@DoNotStrip
class A11yNitro : HybridA11yNitroSpec() {
    override fun disableOptimisticState() { A11yNitroConfig.optimisticStateEnabled = false }
    override fun enableOptimisticState() { A11yNitroConfig.optimisticStateEnabled = true }

    override fun announce(message: String, queued: Boolean): Unit {
        val context = NitroModules.applicationContext ?: return
        val manager = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager
        if (manager?.isEnabled != true) return
        val event = AccessibilityEvent.obtain(AccessibilityEvent.TYPE_ANNOUNCEMENT)
        event.text.add(message)
        manager.sendAccessibilityEvent(event)
    }

    override fun addVoiceOverStatusListener(callback: (isEnabled: Boolean) -> Unit): () -> Unit {
        val context = NitroModules.applicationContext ?: return {}
        val manager = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager

        val listener = AccessibilityManager.TouchExplorationStateChangeListener { isEnabled ->
            callback(isEnabled)
        }
        manager.addTouchExplorationStateChangeListener(listener)

        return {
            manager.removeTouchExplorationStateChangeListener(listener)
        }
    }
}
