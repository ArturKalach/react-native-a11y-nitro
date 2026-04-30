#import "RCTViewComponentView+A11yNitro.h"
#import "RNA11yNitroOptimisticSession.h"
#import "RNA11yNitroConfig.h"
#import <objc/runtime.h>
#import <react/renderer/components/view/ViewProps.h>

using namespace facebook::react;

// MARK: - Swizzle helper

static void rnA11yNitroSwizzle(Class cls, SEL original, SEL replacement) {
    Method originalMethod  = class_getInstanceMethod(cls, original);
    Method replacementMethod = class_getInstanceMethod(cls, replacement);
    BOOL added = class_addMethod(cls, original,
                                 method_getImplementation(replacementMethod),
                                 method_getTypeEncoding(replacementMethod));
    if (added) {
        class_replaceMethod(cls, replacement,
                            method_getImplementation(originalMethod),
                            method_getTypeEncoding(originalMethod));
    } else {
        method_exchangeImplementations(originalMethod, replacementMethod);
    }
}

// MARK: - Forward declarations

@interface UIView (RNA11yNitroWrapperDetection)
- (BOOL)isRnA11yNitroOptimistic;
@end

// MARK: - Private interface

@interface RCTViewComponentView (RNA11yNitroPrivate)
- (nullable UIView *)rnA11yNitroWrapperView;
- (nullable RNA11yNitroOptimisticSession *)rnA11yNitroOptimisticSession;
- (BOOL)isOptimisticStateEnabled;
- (void)rnA11yNitroBeginOptimisticState:(NSString *)reason;
- (void)rnA11yNitroEndOptimisticState;

- (NSString *)rnA11yNitro_accessibilityValue;
- (BOOL)rnA11yNitro_accessibilityActivate;
- (void)rnA11yNitro_accessibilityIncrement;
- (void)rnA11yNitro_accessibilityDecrement;
- (void)rnA11yNitro_updateProps:(const Props::Shared &)props oldProps:(const Props::Shared &)oldProps;
@end

// MARK: - Implementation

@implementation RCTViewComponentView (A11yNitro)

static void * const kOptimisticStateKey = (void *)&kOptimisticStateKey;

// MARK: View detection

- (nullable UIView *)rnA11yNitroWrapperView {
    UIView *parent = self.superview;
    if (![parent isKindOfClass:[RCTViewComponentView class]]) return nil;
    UIView *contentView = ((RCTViewComponentView *)parent).contentView;
    return [contentView respondsToSelector:@selector(isRnA11yNitroOptimistic)] ? contentView : nil;
}

- (BOOL)isOptimisticStateEnabled {
    if (!RNA11yNitroConfig.optimisticStateEnabled) return NO;
    UIView *wrapper = [self rnA11yNitroWrapperView];
    return wrapper == nil || [wrapper isRnA11yNitroOptimistic];
}

// MARK: Optimistic session

- (nullable RNA11yNitroOptimisticSession *)rnA11yNitroOptimisticSession {
    return objc_getAssociatedObject(self, kOptimisticStateKey);
}

- (void)rnA11yNitroBeginOptimisticState:(NSString *)reason {
    UIView *wrapper = [self rnA11yNitroWrapperView];
    if ((wrapper && ![wrapper isRnA11yNitroOptimistic]) || !RNA11yNitroConfig.optimisticStateEnabled) return;
    const auto &props = static_cast<const ViewProps &>(*_props);
    RNA11yNitroOptimisticSession *session =
        [RNA11yNitroOptimisticSession sessionWithProps:props reason:reason resolver:wrapper];
    objc_setAssociatedObject(self, kOptimisticStateKey, session, OBJC_ASSOCIATION_RETAIN_NONATOMIC);
}

- (void)rnA11yNitroEndOptimisticState {
    objc_setAssociatedObject(self, kOptimisticStateKey, nil, OBJC_ASSOCIATION_RETAIN_NONATOMIC);
}

// MARK: Swizzle install


#ifdef RCT_DYNAMIC_FRAMEWORKS

__attribute__((constructor))
static void InstallA11ySPSwizzles(void) {
    Class cls = objc_getClass("RCTViewComponentView");
    if (!cls) return;

    rnA11yNitroSwizzle(cls, @selector(accessibilityValue),     @selector(rnA11yNitro_accessibilityValue));
    rnA11yNitroSwizzle(cls, @selector(accessibilityActivate),  @selector(rnA11yNitro_accessibilityActivate));
    rnA11yNitroSwizzle(cls, @selector(accessibilityIncrement), @selector(rnA11yNitro_accessibilityIncrement));
    rnA11yNitroSwizzle(cls, @selector(accessibilityDecrement), @selector(rnA11yNitro_accessibilityDecrement));
    rnA11yNitroSwizzle(cls, @selector(updateProps:oldProps:),  @selector(rnA11yNitro_updateProps:oldProps:));
}

#else


+ (void)load {
    static dispatch_once_t onceToken;
    dispatch_once(&onceToken, ^{
        Class cls = [self class];
        rnA11yNitroSwizzle(cls, @selector(accessibilityValue),     @selector(rnA11yNitro_accessibilityValue));
        rnA11yNitroSwizzle(cls, @selector(accessibilityActivate),  @selector(rnA11yNitro_accessibilityActivate));
        rnA11yNitroSwizzle(cls, @selector(accessibilityIncrement), @selector(rnA11yNitro_accessibilityIncrement));
        rnA11yNitroSwizzle(cls, @selector(accessibilityDecrement), @selector(rnA11yNitro_accessibilityDecrement));
        rnA11yNitroSwizzle(cls, @selector(updateProps:oldProps:),  @selector(rnA11yNitro_updateProps:oldProps:));
    });
}

#endif


// MARK: Swizzled methods

- (void)rnA11yNitro_updateProps:(const Props::Shared &)props oldProps:(const Props::Shared &)oldProps {
    [self rnA11yNitro_updateProps:props oldProps:oldProps];

    if (objc_getAssociatedObject(self, kOptimisticStateKey) == nil) return;
    const auto &oldViewProps = static_cast<const ViewProps &>(*oldProps);
    const auto &newViewProps = static_cast<const ViewProps &>(*props);
    if (oldViewProps.accessibilityState != newViewProps.accessibilityState ||
        oldViewProps.accessibilityValue != newViewProps.accessibilityValue) {
        [self rnA11yNitroEndOptimisticState];
    }
}

- (BOOL)rnA11yNitro_accessibilityActivate {
    [self rnA11yNitroBeginOptimisticState:@"activate"];
    return [self rnA11yNitro_accessibilityActivate];
}

- (void)rnA11yNitro_accessibilityIncrement {
    [self rnA11yNitroBeginOptimisticState:@"increment"];
    [self rnA11yNitro_accessibilityIncrement];
}

- (void)rnA11yNitro_accessibilityDecrement {
    [self rnA11yNitroBeginOptimisticState:@"decrement"];
    [self rnA11yNitro_accessibilityDecrement];
}

- (NSString *)rnA11yNitro_accessibilityValue {
    RNA11yNitroOptimisticSession *session = [self rnA11yNitroOptimisticSession];
    if ([self isOptimisticStateEnabled] && session != nil) {
        const auto &props = static_cast<const ViewProps &>(*_props);
        return [session accessibilityValueForView:self props:props fallbackValue:super.accessibilityValue];
    }
    return [self rnA11yNitro_accessibilityValue];
}

@end
