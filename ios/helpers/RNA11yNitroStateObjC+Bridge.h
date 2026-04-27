#pragma once
#import <Foundation/Foundation.h>
#import <react/renderer/components/view/ViewProps.h>

using namespace facebook::react;

// ObjC interface mirroring the @objc Swift class — no -Swift.h import needed.
@interface RNA11yNitroStateObjC : NSObject
@property (nonatomic, copy, nullable) NSString *checked;   // "checked" | "unchecked" | "mixed"
@property (nonatomic, strong, nullable) NSNumber *expanded;
@property (nonatomic, strong, nullable) NSNumber *busy;
@property (nonatomic, strong, nullable) NSNumber *disabled;
@property (nonatomic, strong, nullable) NSNumber *selected;
@end

// Bridge: convert between React Native's C++ AccessibilityState and RNA11yNitroStateObjC.
@interface RNA11yNitroStateObjC (Bridge)
+ (instancetype)map:(const AccessibilityState &)state;
+ (AccessibilityState)unmap:(RNA11yNitroStateObjC *)state;
@end
