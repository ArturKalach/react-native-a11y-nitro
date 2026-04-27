import NitroModules

/// ObjC-compatible wrapper around the Nitro-backed A11yState C++ struct.
/// Use init(_:) to convert from Nitro and toA11yState() to convert back.
@objc(RNA11yNitroStateObjC)
final class RNA11yNitroStateObjC: NSObject {
  /// "checked" | "unchecked" | "mixed" | nil
  @objc var checked: String?
  @objc var expanded: NSNumber?
  @objc var busy: NSNumber?
  @objc var disabled: NSNumber?
  @objc var selected: NSNumber?

  @objc override init() { super.init() }

  init(_ state: A11yState) {
    checked = state.checked.map {
      switch $0 {
      case .checked:   return "checked"
      case .unchecked: return "unchecked"
      case .mixed:     return "mixed"
      }
    }
    expanded = state.expanded.map { NSNumber(value: $0) }
    busy     = state.busy.map     { NSNumber(value: $0) }
    disabled = state.disabled.map { NSNumber(value: $0) }
    selected = state.selected.map { NSNumber(value: $0) }
  }

  func toA11yState() -> A11yState {
    let checkedValue: A11yChecked? = checked.flatMap {
      switch $0 {
      case "checked":   return .checked
      case "unchecked": return .unchecked
      case "mixed":     return .mixed
      default:          return nil
      }
    }
    return A11yState(
      checked:  checkedValue,
      expanded: expanded?.boolValue,
      busy:     busy?.boolValue,
      disabled: disabled?.boolValue,
      selected: selected?.boolValue
    )
  }
}
