#pragma once
#import <Foundation/Foundation.h>
#import "RNA11yNitroStateObjC+Bridge.h"

using namespace facebook::react;

@interface RNA11yNitroOptimisticSession : NSObject

@property (nonatomic, copy, readonly) NSString *reason;
@property (nonatomic, copy, readonly, nullable) NSString *resolvedValue;
@property (nonatomic, strong, readonly, nullable) RNA11yNitroStateObjC *resolvedState;

+ (instancetype)sessionWithProps:(const ViewProps &)props
                          reason:(NSString *)reason
                        resolver:(UIView *)resolver;

- (nullable NSString *)accessibilityValueForView:(UIView *)view
                                           props:(const ViewProps &)props
                                   fallbackValue:(nullable NSString *)fallbackValue;
@end
