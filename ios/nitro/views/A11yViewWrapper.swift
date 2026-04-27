import UIKit
import NitroModules

class A11yViewWrapper: UIView {
  override init(frame: CGRect) {
    super.init(frame: frame)
    isUserInteractionEnabled = false
  }

  required init?(coder: NSCoder) {
    super.init(coder: coder)
    isUserInteractionEnabled = false
  }

  @objc var isRnA11yNitroOptimistic: Bool = true
  var accessibilityStateHandler: ((String, A11yState) -> A11yState)?
  var accessibilityValueHandler: ((String) -> String)?

  @objc func rnA11yNitroResolveAccessibilityValue(_ reason: String) -> String? {
    accessibilityValueHandler?(reason)
  }

  @objc func rnA11yNitroResolveAccessibilityState(_ reason: String, state: RNA11yNitroStateObjC) -> RNA11yNitroStateObjC? {
    guard let result = accessibilityStateHandler?(reason, state.toA11yState()) else { return nil }
    return RNA11yNitroStateObjC(result)
  }
}
