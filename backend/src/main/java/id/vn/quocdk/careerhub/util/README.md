# util

Pure utility functions (static methods), no Spring context dependency, no state.

Examples: `DateUtils.java`, `StringUtils.java` (if Apache Commons/Guava isn't enough), `SlugUtils.java`.
If a "util" starts needing to inject another bean, it should become a `@Service`/`@Component` in a more
appropriate package — it no longer belongs in `util`.
