import UIKit
import NitroModules

class A11yViewNitro: HybridA11yViewNitroSpec {
  private let wrapper = A11yViewWrapper()
  var view: UIView { wrapper }

  var accessibilityStateHandler: ((String, A11yState) -> A11yState)? {
    didSet { wrapper.accessibilityStateHandler = accessibilityStateHandler }
  }

  var accessibilityValueHandler: ((String) -> String)? {
    didSet { wrapper.accessibilityValueHandler = accessibilityValueHandler }
  }

  var onScreenReaderFocus: (() -> Void)? = nil
  var onScreenReaderBlur: (() -> Void)? = nil
  var onKeyboardFocus: (() -> Void)? = nil
  var onKeyboardBlur: (() -> Void)? = nil
  var focusGroupIdentifier: String? = nil
  var tintColor: String? = nil
}
