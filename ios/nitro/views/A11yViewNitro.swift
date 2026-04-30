import UIKit
import NitroModules

class A11yViewNitro: HybridA11yViewNitroSpec {
  private let wrapper = A11yViewWrapper()
  var view: UIView { wrapper }

  var isOptimisticEnabled: Bool = true {
    didSet { wrapper.isRnA11yNitroOptimistic = isOptimisticEnabled }
  }

  var accessibilityStateHandler: ((String, A11yState) -> A11yState)? {
    didSet { wrapper.accessibilityStateHandler = accessibilityStateHandler }
  }

  var accessibilityValueHandler: ((String) -> String)? {
    didSet { wrapper.accessibilityValueHandler = accessibilityValueHandler }
  }

}
