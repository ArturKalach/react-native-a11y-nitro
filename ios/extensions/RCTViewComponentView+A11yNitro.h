#pragma once
#import <React/RCTViewComponentView.h>

/**
 * Category on RCTViewComponentView that adds optimistic-state behaviour for
 * A11yNitro views. The swizzle is installed automatically via +load — no manual
 * setup required.
 */
@interface RCTViewComponentView (A11yNitro)
@end
