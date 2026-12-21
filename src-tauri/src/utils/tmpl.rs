pub const ITEM_LOCAL: &str = "# Profile Template for Flux

proxies: []

proxy-groups: []

rules: []
";

pub const ITEM_MERGE: &str = "# Profile Enhancement Merge Template for Flux

profile:
  store-selected: true
";

pub const ITEM_MERGE_EMPTY: &str = "# Profile Enhancement Merge Template for Flux

";

pub use flux_config_render::ITEM_SCRIPT;

pub const ITEM_RULES: &str = "# Profile Enhancement Rules Template for Flux

prepend: []

append: []

delete: []
";

pub const ITEM_PROXIES: &str = "# Profile Enhancement Proxies Template for Flux

prepend: []

append: []

delete: []
";

pub const ITEM_GROUPS: &str = "# Profile Enhancement Groups Template for Flux

prepend: []

append: []

delete: []
";
