#import "RNA11yNitroStateObjC+Bridge.h"

using namespace facebook::react;

@implementation RNA11yNitroStateObjC (Bridge)

+ (instancetype)map:(const AccessibilityState &)s {
    RNA11yNitroStateObjC *obj = [RNA11yNitroStateObjC new];
    if (s.checked == AccessibilityState::Checked)        obj.checked = @"checked";
    else if (s.checked == AccessibilityState::Unchecked) obj.checked = @"unchecked";
    else if (s.checked == AccessibilityState::Mixed)     obj.checked = @"mixed";
    if (s.expanded.has_value()) obj.expanded = @(s.expanded.value());
    if (s.busy)     obj.busy     = @YES;
    if (s.disabled) obj.disabled = @YES;
    if (s.selected) obj.selected = @YES;
    return obj;
}

+ (AccessibilityState)unmap:(RNA11yNitroStateObjC *)obj {
    AccessibilityState s = {};
    if ([obj.checked isEqualToString:@"checked"])        s.checked = AccessibilityState::Checked;
    else if ([obj.checked isEqualToString:@"unchecked"]) s.checked = AccessibilityState::Unchecked;
    else if ([obj.checked isEqualToString:@"mixed"])     s.checked = AccessibilityState::Mixed;
    if (obj.expanded) s.expanded = obj.expanded.boolValue;
    if (obj.busy)     s.busy     = obj.busy.boolValue;
    if (obj.disabled) s.disabled = obj.disabled.boolValue;
    if (obj.selected) s.selected = obj.selected.boolValue;
    return s;
}

@end
