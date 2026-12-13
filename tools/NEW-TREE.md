# THE NEW TREE — maps as layered textures, shading/ as its own concern

*(current — reflects the landed tree as of 2026-07-17, after the de_debug-* rename:
de_debug-router → de_router, de_debug-state → de_state, de_debug-style deleted.
No longer a draft; this is what is on disk.)*

Rules §11: static vs dynamic maps kept apart. th_map-texture-stages.md: every map
grows toward 8 LAYERS (like a material's 8 texture stages); blending them IS shading,
and absolutes caching. So maps/ folders will hold LAYERS, and the meshing/blending
machinery is a SEPARATE concern — a shading/ subsystem — not buried in any one map.

Two homes reserved so the future work has a place (still empty, declared so the
groundwork is legible):
   shading/            bl_ blend/mesh utility — lerps N layers into one read
   shading/shaders/    sh_ shader files as CONFIG (.frag-style math run as data)
Nothing lives in them yet; they are placeholders the mover created.

ma_ maps below are TODAY's single-layer maps; the layer dimension is added later,
in place, without moving them again.

✗carried = a module that was dead (nothing imported it) at refactor time and was
carried to its correct home rather than deleted. The marker is historical.

js/
    main.js

js/boot/
    bo_paster.js

js/core/
    co_color-palette.js
    co_config-loader.js   ✗carried
    co_config.js
    co_cycle-meter.js
    co_dormancy.js
    co_future-cache.js
    co_gate.js
    co_governor.js
    co_loader.js   ✗carried
    co_math.js
    co_ms-probe.js
    co_prefs-store.js
    co_quality-ladder.js
    co_que-ops.js
    co_registry.js   ✗carried
    co_render-pulse.js
    co_state-cache.js
    co_state.js

js/core/maps/
    ma_field-grid.js
    ma_map-rule.js

js/core/governors/
    go_governor-profiles.js
    go_gui-governor.js
    go_master-governor.js
    go_physics-governor.js   ✗carried
    go_render-governor.js   ✗carried
    go_tween-governor.js

js/config/
    cf_config-index.js

js/config/base/
    cf_config-audio.js
    cf_config-game.js
    cf_config-overlay.js
    cf_config-physics.js
    cf_config-render.js

js/physics/
    ph_collisions.js
    ph_creation.js
    ph_softbody.js   ✗carried
    ph_tick.js

js/physics/maps/static/
    ma_sun-grav-map.js

js/physics/maps/dynamic/
    ma_gravity-field.js

js/heat/
    he_burning-system.js

js/heat/maps/dynamic/
    ma_burn-map.js

js/rendering/
    re_accumulator.js
    re_bodies.js
    re_debug-renderer.js
    re_dot-atlas-renderer.js
    re_dot-atlas.js
    re_effects.js
    re_particle-management.js
    re_particles.js
    re_renderer.js
    re_sun.js
    re_texture-atlas.js   ✗carried
    re_tween-renderer.js

js/rendering/effects/
    ef_ash-overlay.js
    ef_burning-particles.js
    ef_heat-sparkles.js
    ef_nova.js

js/paint/
    pt_painting-button.js
    pt_painting-state.js

js/input/
    in_aims.js
    in_buttons.js
    in_camera.js
    in_config-menu.js
    in_debug.js
    in_input.js
    in_keyboard.js
    in_planet.js
    in_selection-tool.js
    in_ui.js

js/input/maps/static/
    ma_aims-cast.js
    ma_aims-edge.js
    ma_aims-profiles.js
    ma_aims.js

js/camera/
    ca_camera.js

js/entities/
    en_asteroids.js
    en_planet.js   ✗carried

js/buttons/
    bu_button-definitions.js   ✗carried
    bu_button-registry.js

js/debug/
    de_auto-tuner.js
    de_benchmark.js
    de_button-rebind.js
    de_console-view.js
    de_controls.js
    de_draw-call-counter.js
    de_fps-counter.js
    de_fps-piano.js
    de_knob-info.js
    de_knob-manual.js
    de_master-slider-renderer.js
    de_ops-ledger.js
    de_panel-arrange.js
    de_panel-info.js
    de_panel-master.js
    de_panel-snap-guides.js
    de_panel-style.js
    de_panel-trail.js
    de_panel.js
    de_physics-counter.js
    de_router.js
    de_sat-blobs.js
    de_selection-panel-extras.js
    de_selection-vitals.js
    de_state.js
    de_stats.js
    de_tetris-fan.js
    de_trail-profiles.js
    de_trajectory-preview.js
    de_work-wheel.js

js/debug/maps/
    ma_console-pages.js
    ma_graph-pages.js
    ma_panel-pages.js
    ma_pinned-pages.js

js/debug/panels/
    pa_panel-loader.js

js/tuning/
    tu_tuning-layer.js

js/ui/
    ui_canvas-satellites.js
    ui_config-menu.js
    ui_instructions.js   ✗carried
    ui_overlays.js
    ui_planet-inspector.js   ✗carried
    ui_sun-spread.js
    ui_update-feed.js
    ui_update-pop.js
    ui_warmup-flow.js
    ui_zoom-enhancer.js

js/monetization/
    mo_ads.js   ✗carried

js/shading/                (reserved — the CPU shading pipeline, see thoughts)
    bl_blend.js            ← future: mesh 8 map layers into one read
  js/shading/shaders/
    sh_*.frag / sh_*.js    ← future: shader files as config, run pixel-to-pixel

js/debug/panels/
    this_manifest.json     ← the JSON router
    pa_*.json              ← 28 panels (incl. the kept copies pa_physics-1, pa_queops-core-copy)
