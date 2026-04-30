#import "RNA11yNitroOptimisticSession.h"
#import <React/RCTConversions.h>
#import <React/RCTLocalizedString.h>
#import <react/renderer/components/view/ViewProps.h>
#import <react/renderer/components/view/accessibilityPropsConversions.h>

using namespace facebook::react;

// Forward declaration — lets ObjC call @objc Swift methods without importing -Swift.h.
@interface UIView (RNA11yNitroViewResolving)
- (nullable NSString *)rnA11yNitroResolveAccessibilityValue:(NSString *)reason;
- (nullable RNA11yNitroStateObjC *)rnA11yNitroResolveAccessibilityState:(NSString *)reason state:(RNA11yNitroStateObjC *)state;
@end

@interface RNA11yNitroOptimisticSession ()
@property (nonatomic, assign) AccessibilityState initialState;
@property (nonatomic, copy, readwrite, nullable) NSString *resolvedValue;
@property (nonatomic, strong, readwrite, nullable) RNA11yNitroStateObjC *resolvedState;
@property (nonatomic, copy, readwrite) NSString *reason;
@end

@implementation RNA11yNitroOptimisticSession

+ (instancetype)sessionWithProps:(const ViewProps &)props
                          reason:(NSString *)reason
                        resolver:(UIView *)resolver {
    RNA11yNitroOptimisticSession *session = [RNA11yNitroOptimisticSession new];
    session.initialState = props.accessibilityState.value_or(AccessibilityState{});
    session.reason = reason;

    if ([resolver respondsToSelector:@selector(rnA11yNitroResolveAccessibilityState:state:)]) {
        RNA11yNitroStateObjC *mapped = [RNA11yNitroStateObjC map:session.initialState];
        session.resolvedState = [resolver rnA11yNitroResolveAccessibilityState:reason state:mapped];
    }
    if ([resolver respondsToSelector:@selector(rnA11yNitroResolveAccessibilityValue:)]) {
        session.resolvedValue = [resolver rnA11yNitroResolveAccessibilityValue:reason];
    }
    return session;
}

- (nullable NSString *)accessibilityValueForView:(UIView *)view
                                           props:(const ViewProps &)props
                                   fallbackValue:(nullable NSString *)fallbackValue {
    NSString *role = (props.role != Role::None)
        ? [NSString stringWithUTF8String:toString(props.role).c_str()]
        : [NSString stringWithUTF8String:props.accessibilityRole.c_str()];

    AccessibilityState state;
    if (self.resolvedState) {
        state = [RNA11yNitroStateObjC unmap:self.resolvedState];
    } else {
        state = self.initialState;
        BOOL isRadio = [role isEqualToString:@"radio"];
        if (state.checked == AccessibilityState::Checked && !isRadio) {
            state.checked = AccessibilityState::Unchecked;
        } else if (state.checked == AccessibilityState::Unchecked) {
            state.checked = AccessibilityState::Checked;
        } else if (state.checked == AccessibilityState::Mixed) {
            state.checked = AccessibilityState::Checked;
        }
    }

    BOOL isSwitch = (view.accessibilityTraits & AccessibilityTraitSwitch) == AccessibilityTraitSwitch;
    return [self accessibilityStringForState:state role:role isSwitch:isSwitch fallbackValue:fallbackValue];
}

// Mirrors default React Native accessibility value computation.
// Keep in sync with RN internals — do not add library-specific logic here.
- (nullable NSString *)accessibilityStringForState:(AccessibilityState)state
                                              role:(NSString *)role
                                          isSwitch:(BOOL)isSwitch
                                     fallbackValue:(nullable NSString *)fallbackValue {
    if (isSwitch) {
        if (state.checked == AccessibilityState::Checked)   return @"1";
        if (state.checked == AccessibilityState::Unchecked) return @"0";
    }

    NSMutableArray *parts = [NSMutableArray new];

    if ([role isEqualToString:@"checkbox"]) {
        [parts addObject:RCTLocalizedString("checkbox", "checkable interactive control")];
    }
    if ([role isEqualToString:@"radio"]) {
        [parts addObject:RCTLocalizedString("radio button",
            "a checkable input that when associated with other radio buttons, only one of which can be checked at a time")];
    }

    if (state.checked == AccessibilityState::Checked) {
        [parts addObject:RCTLocalizedString("checked", "a checkbox, radio button, or other widget which is checked")];
    } else if (state.checked == AccessibilityState::Unchecked) {
        [parts addObject:RCTLocalizedString("unchecked", "a checkbox, radio button, or other widget which is unchecked")];
    } else if (state.checked == AccessibilityState::Mixed) {
        [parts addObject:RCTLocalizedString("mixed",
            "a checkbox, radio button, or other widget which is both checked and unchecked")];
    }

    if (state.expanded.value_or(false)) {
        [parts addObject:RCTLocalizedString("expanded",
            "a menu, dialog, accordian panel, or other widget which is expanded")];
    }
    if (state.busy) {
        [parts addObject:RCTLocalizedString("busy", "an element currently being updated or modified")];
    }

    NSString *value = self.resolvedValue ?: fallbackValue;
    if (value) [parts addObject:value];

    return parts.count > 0 ? [parts componentsJoinedByString:@", "] : nil;
}

@end
