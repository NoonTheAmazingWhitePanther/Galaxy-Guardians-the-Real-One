# Galaxy Guardians — Code Index

_Generated 2026-08-29 09:33 by `scripts/gen-index.mjs`. A map of where things are —
functions, methods, objects, classes, HTML ids, panel JSON. **Stale the moment
code moves**; rerun `node scripts/gen-index.mjs` after any rename/move._

Files: 593 js · 37 json · 93 html ids · 3378 unique symbol names

## 1. Duplicate symbol names — the "there are 3 drawAll" list

Names defined in more than one place. Exact pointers so you never grep twice.

- `debugInfo` ×45 → js/core/co_atlas-ledger.js:60 · js/core/co_mem-probe.js:230 · js/core/co_post-buffer.js:261 · js/core/co_render-pulse.js:306 · js/core/co_state-cache.js:112 · js/core/dormancy/dm_witness.js:53 · js/core/future-cache/fc_query.js:44 · js/core/governor/gv_screen.js:156 · js/core/governor/gv_trail.js:16 · js/core/governors/go_gui-governor.js:26 · js/core/governors/go_master-governor.js:53 · js/core/governors/go_resolution-governor.js:101 · js/core/render-pulse/rp_adapt.js:100 · js/core/render-pulse/rp_auto-m1.js:159 · js/core/render-pulse/rp_checkup.js:22 · js/core/render-pulse/rp_red.js:168 · js/debug/auto-tuner/at_reset.js:33 · js/debug/checks/ck_clip-probe.js:182 · js/debug/de_benchmark.js:509 · js/debug/de_fps-counter.js:102 · js/debug/de_fps-detail.js:140 · js/debug/de_map-overlays.js:34 · js/debug/de_stats.js:72 · js/debug/de_vsync-probe.js:246 · js/debug/export-config/ec_triggers.js:45 · js/debug/flow/fl_model.js:283 · js/debug/flow/fl_port.js:252 · js/debug/fps-piano/fp_port.js:198 · js/entities/noon-titan/nt_render.js:98 · js/input/maps/static/aims/am_debug.js:70 · js/rendering/effects/ef_body-glow-bake.js:159 · js/rendering/re_accumulator.js:295 · js/rendering/re_alpha-play.js:60 · js/rendering/re_cull.js:85 · js/rendering/re_partial.js:230 · js/rendering/re_sun-atlas.js:178 · js/rendering/re_sun-bake.js:105 · js/ui/maps/gui-editor/ge_shell.js:174 · js/ui/maps/gui-materializer/gm_shell.js:113 · js/ui/maps/gui-mode/gm_map.js:233 · js/ui/maps/ma_knob-list.js:124 · js/ui/maps/ma_page-contexts.js:316 · js/ui/ui_selection-focus.js:130 · js/ui/ui_update-feed.js:166 · js/ui/virtual/vs_port.js:153
- `fn` ×39 → js/debug/de_graph-bake.js:83 · js/input/droplist/dl_camera.js:18 · js/input/droplist/dl_camera.js:29 · js/input/droplist/dl_camera.js:46 · js/input/droplist/dl_camera.js:88 · js/input/droplist/dl_core.js:34 · js/input/droplist/dl_debug.js:41 · js/input/droplist/dl_keys.js:28 · js/input/droplist/dl_painting.js:14 · js/input/droplist/dl_render-path.js:30 · js/input/droplist/dl_stats.js:15 · js/input/droplist/dl_stats.js:30 · js/input/droplist/dl_stats.js:38 · js/input/droplist/dl_stats.js:62 · js/input/droplist/dl_stats.js:69 · js/input/droplist/dl_stats.js:79 · js/input/droplist/dl_stats.js:96 · js/input/droplist/dl_stats.js:108 · js/input/droplist/dl_stats.js:120 · js/input/droplist/dl_stats.js:129 · js/input/droplist/dl_stats.js:139 · js/input/droplist/dl_stats.js:146 · js/input/droplist/dl_system.js:50 · js/input/droplist/dl_system.js:66 · js/input/droplist/dl_system.js:80 · js/input/droplist/dl_system.js:99 · js/input/droplist/dl_system.js:123 · js/input/droplist/dl_system.js:237 · js/input/droplist/dl_system.js:247 · js/input/droplist/dl_system.js:256 · js/input/droplist/dl_system.js:269 · js/physics/ph_creation.js:13 · js/physics/ph_creation.js:25 · js/physics/ph_creation.js:142 · js/physics/ph_creation.js:189 · js/physics/ph_creation.js:214 · js/physics/tick/pt_coast.js:50 · js/physics/tick/pt_split.js:36 · js/rendering/effects/ef_nova.js:157
- `probe` ×34 → js/input/droplist/dl_camera.js:16 · js/input/droplist/dl_camera.js:27 · js/input/droplist/dl_camera.js:43 · js/input/droplist/dl_camera.js:84 · js/input/droplist/dl_debug.js:34 · js/input/droplist/dl_keys.js:20 · js/input/droplist/dl_painting.js:11 · js/input/droplist/dl_render-path.js:24 · js/input/droplist/dl_stats.js:12 · js/input/droplist/dl_stats.js:27 · js/input/droplist/dl_stats.js:34 · js/input/droplist/dl_stats.js:60 · js/input/droplist/dl_stats.js:66 · js/input/droplist/dl_stats.js:76 · js/input/droplist/dl_stats.js:93 · js/input/droplist/dl_stats.js:105 · js/input/droplist/dl_stats.js:117 · js/input/droplist/dl_stats.js:127 · js/input/droplist/dl_stats.js:137 · js/input/droplist/dl_stats.js:144 · js/input/droplist/dl_system.js:47 · js/input/droplist/dl_system.js:63 · js/input/droplist/dl_system.js:76 · js/input/droplist/dl_system.js:96 · js/input/droplist/dl_system.js:120 · js/input/droplist/dl_system.js:183 · js/input/droplist/dl_system.js:210 · js/input/droplist/dl_system.js:221 · js/input/droplist/dl_system.js:228 · js/input/droplist/dl_system.js:235 · js/input/droplist/dl_system.js:243 · js/input/droplist/dl_system.js:252 · js/input/droplist/dl_system.js:266 · js/input/in_key-health.js:16
- `state` ×29 → js/core/co_state.js:4 · js/core/future-cache/fc_state.js:5 · js/debug/piano/pi_texture.js:72 · js/debug/work-wheel/ww_state.js:4 · js/input/debug/id_state.js:7 · js/input/droplist/dl_camera.js:45 · js/input/droplist/dl_camera.js:51 · js/input/droplist/dl_camera.js:57 · js/input/droplist/dl_camera.js:63 · js/input/droplist/dl_camera.js:77 · js/input/droplist/dl_camera.js:87 · js/input/droplist/dl_debug.js:40 · js/input/droplist/dl_debug.js:56 · js/input/droplist/dl_debug.js:64 · js/input/droplist/dl_painting.js:13 · js/input/droplist/dl_render-path.js:27 · js/input/droplist/dl_stats.js:29 · js/input/droplist/dl_system.js:49 · js/input/droplist/dl_system.js:65 · js/input/droplist/dl_system.js:79 · js/input/droplist/dl_system.js:98 · js/input/droplist/dl_system.js:122 · js/input/droplist/dl_system.js:128 · js/input/droplist/dl_system.js:134 · js/input/droplist/dl_system.js:140 · js/input/droplist/dl_system.js:146 · js/input/droplist/dl_system.js:236 · js/input/droplist/dl_system.js:268 · js/input/in_key-health.js:45
- `clear` ×27 → js/boot/bo_paster.js:34 · js/core/co_atlas-ledger.js:34 · js/core/co_event-schedule.js:59 · js/core/co_gate.js:17 · js/core/co_mem-probe.js:153 · js/core/co_post-buffer.js:85 · js/core/co_prefs-store.js:210 · js/core/co_state-cache.js:107 · js/core/governor/gv_registry.js:43 · js/core/governors/go_master-governor.js:69 · js/core/maps/ma_field-grid.js:41 · js/core/maps/map-rule/mr_loose-fields.js:15 · js/core/maps/map-rule/mr_plane-fields.js:13 · js/debug/ai/split/sp_view.js:87 · js/debug/de_bench-schedule.js:69 · js/debug/de_memos.js:90 · js/debug/de_panel-snap-guides.js:152 · js/debug/history/hi_store.js:148 · js/debug/knob-master/km_pin.js:78 · js/debug/knob-master/km_select.js:126 · js/debug/measure/mx_board.js:87 · js/heat/maps/dynamic/ma_burn-map.js:26 · js/input/in_key-health.js:28 · js/rendering/re_accumulator.js:265 · js/rendering/re_pixel-verse.js:37 · js/rendering/re_sun-atlas.js:199 · js/ui/ui_update-feed.js:162
- `init` ×27 → js/camera/ca_camera.js:12 · js/core/co_prefs-store.js:280 · js/debug/console-view/cv_shell.js:24 · js/debug/de_panel-info.js:17 · js/debug/de_status-badges.js:111 · js/debug/router/dr_shell.js:100 · js/input/debug/id_state.js:76 · js/input/in_aims.js:35 · js/input/in_camera.js:10 · js/input/in_config-menu.js:6 · js/input/in_planet.js:24 · js/input/in_ui.js:19 · js/input/input/ii_module.js:53 · js/main.js:22 · js/main/mn_boot.js:70 · js/paint/pt_painting-button.js:9 · js/rendering/effects/ef_ash-overlay.js:28 · js/rendering/effects/ef_heat-sparkles.js:11 · js/rendering/re_accumulator.js:42 · js/ui/maps/gui-editor/ge_shell.js:31 · js/ui/maps/gui-materializer/gm_shell.js:20 · js/ui/maps/gui-mode/gm_map.js:23 · js/ui/ui_config-menu.js:7 · js/ui/ui_selection-focus.js:21 · js/ui/ui_session-clock.js:19 · js/ui/ui_webview-warn.js:8 · js/ui/ui_zoom-enhancer.js:19
- `render` ×27 → js/debug/controls/cn_button.js:9 · js/debug/controls/cn_checkbox.js:8 · js/debug/controls/cn_color.js:9 · js/debug/controls/cn_dropdown.js:9 · js/debug/controls/cn_knob.js:10 · js/debug/controls/cn_renderer.js:15 · js/debug/controls/cn_reset-button.js:8 · js/debug/controls/cn_slider.js:9 · js/debug/controls/cn_wide-button.js:11 · js/debug/de_button-rebind.js:93 · js/debug/de_ghost-view.js:20 · js/debug/de_map-overlays.js:43 · js/debug/de_master-slider-renderer.js:83 · js/debug/flow/fl_port.js:93 · js/debug/fps-piano/fp_piano.js:98 · js/debug/fps-piano/fp_port.js:93 · js/debug/panel-master/pm_render.js:10 · js/debug/work-wheel/ww_render.js:5 · js/debug/work-wheel/ww_render.js:6 · js/entities/noon-titan/nt_render.js:8 · js/input/in_selection-tool.js:196 · js/ui/maps/gui-editor/ge_render.js:7 · js/ui/maps/ma_panel-port.js:121 · js/ui/ui_canvas-satellites.js:246 · js/ui/ui_selection-focus.js:34 · js/ui/ui_zoom-enhancer.js:45 · js/ui/virtual/vs_port.js:75
- `label` ×24 → js/core/co_que-ops.js:93 · js/core/governor/gv_cache.js:36 · js/core/governor/gv_class.js:182 · js/core/governor/gv_input.js:40 · js/core/governor/gv_physics.js:68 · js/core/governor/gv_render.js:55 · js/core/governor/gv_screen.js:151 · js/core/governor/gv_trail.js:14 · js/core/governors/go_governor-profiles.js:81 · js/core/governors/go_gui-governor.js:24 · js/core/governors/go_master-governor.js:45 · js/core/render-pulse/rp_adapt.js:98 · js/core/render-pulse/rp_auto-m1.js:157 · js/core/render-pulse/rp_red.js:166 · js/debug/de_selection-vitals.js:40 · js/debug/knob-master/km_master.js:216 · js/debug/knob-master/km_probe.js:65 · js/input/droplist/dl_stats.js:37 · js/input/droplist/dl_stats.js:68 · js/input/droplist/dl_stats.js:78 · js/input/droplist/dl_stats.js:95 · js/input/droplist/dl_stats.js:107 · js/input/droplist/dl_stats.js:119 · js/input/in_virtual-keyboard.js:109
- `PARTS` ×23 → js/core/co_dormancy.js:10 · js/core/co_future-cache.js:12 · js/core/co_ms-probe.js:10 · js/debug/ai/ai_curve.js:10 · js/debug/de_ai-console.js:43 · js/debug/de_auto-tuner.js:10 · js/debug/de_console-view.js:11 · js/debug/de_export-config.js:9 · js/debug/de_panel-master.js:8 · js/debug/de_panel.js:70 · js/debug/de_router.js:14 · js/debug/de_selection-panel-extras.js:9 · js/debug/de_stats-lab.js:9 · js/debug/de_work-wheel.js:13 · js/entities/en_noon-titan.js:9 · js/input/in_debug.js:10 · js/input/maps/static/ma_aims.js:11 · js/physics/maps/dynamic/ma_gravity-field.js:10 · js/rendering/re_debug-renderer.js:17 · js/rendering/re_effects.js:10 · js/ui/maps/ma_gui-materializer.js:10 · js/ui/maps/ma_gui-menubar.js:11 · js/ui/maps/ma_html-gui-editor.js:18
- `toggle` ×23 → js/core/render-pulse/rp_adapt.js:54 · js/core/render-pulse/rp_auto-m1.js:87 · js/core/render-pulse/rp_red.js:93 · js/debug/ai/ai_shell.js:26 · js/debug/ai/legend/lg_view.js:52 · js/debug/ai/split/sp_view.js:59 · js/debug/auto-tuner/at_state.js:47 · js/debug/de_check-list.js:62 · js/debug/de_map-overlays.js:25 · js/debug/de_panel-info.js:24 · js/debug/de_tetris-fan.js:49 · js/debug/fps-piano/fp_piano.js:93 · js/debug/history/hi_todo.js:88 · js/debug/knob-master/km_page.js:169 · js/debug/knob-master/km_pin.js:64 · js/debug/knob-master/km_probe.js:71 · js/input/debug/down/dn_blobs.js:24 · js/input/in_selection-tool.js:40 · js/paint/pt_painting-state.js:15 · js/ui/light_tuning_layer.js:75 · js/ui/maps/ma_page-contexts.js:302 · js/ui/ui_config-menu.js:95 · js/ui/ui_zoom-enhancer.js:39
- `_asm` ×22 → js/core/co_dormancy.js:13 · js/core/co_future-cache.js:23 · js/core/co_ms-probe.js:16 · js/debug/ai/ai_curve.js:13 · js/debug/de_ai-console.js:54 · js/debug/de_auto-tuner.js:13 · js/debug/de_console-view.js:22 · js/debug/de_export-config.js:12 · js/debug/de_panel-master.js:11 · js/debug/de_router.js:25 · js/debug/de_selection-panel-extras.js:12 · js/debug/de_stats-lab.js:12 · js/debug/de_work-wheel.js:24 · js/entities/en_noon-titan.js:12 · js/input/in_debug.js:21 · js/input/maps/static/ma_aims.js:17 · js/physics/maps/dynamic/ma_gravity-field.js:16 · js/rendering/re_debug-renderer.js:20 · js/rendering/re_effects.js:13 · js/ui/maps/ma_gui-materializer.js:21 · js/ui/maps/ma_gui-menubar.js:17 · js/ui/maps/ma_html-gui-editor.js:29
- `reset` ×21 → js/core/co_anim-ops.js:168 · js/core/future-cache/fc_play.js:81 · js/core/governor/gv_gain.js:143 · js/core/governor/gv_overrides.js:129 · js/core/governor/gv_registry.js:75 · js/core/governors/go_master-governor.js:36 · js/core/ms-probe/ms_read.js:16 · js/debug/de_draw-call-counter.js:67 · js/debug/de_fps-counter.js:86 · js/debug/de_fps-detail.js:133 · js/debug/de_ops-ledger.js:113 · js/debug/de_physics-counter.js:71 · js/debug/de_vsync-probe.js:217 · js/debug/piano/pi_input.js:160 · js/debug/piano/pi_physics.js:135 · js/debug/piano/pi_texture.js:117 · js/debug/profile/pr_store.js:72 · js/input/in_hotkey-map.js:36 · js/rendering/re_cull.js:64 · js/rendering/re_partial.js:228 · js/ui/ui_session-clock.js:58
- `tick` ×18 → js/boot/bo_paster.js:95 · js/camera/ca_camera.js:20 · js/core/dormancy/dm_tick.js:8 · js/core/governor/gv_render.js:25 · js/core/governor/gv_screen.js:38 · js/core/governors/go_resolution-governor.js:51 · js/core/maps/map-rule/mr_body-fields.js:32 · js/core/render-pulse/rp_red.js:99 · js/debug/de_button-rebind.js:88 · js/debug/de_fps-counter.js:40 · js/debug/de_stats.js:53 · js/entities/en_asteroids.js:8 · js/entities/noon-titan/nt_tick.js:8 · js/input/maps/static/ma_aims-profiles.js:18 · js/input/maps/static/ma_aims-profiles.js:45 · js/input/maps/static/ma_aims-profiles.js:67 · js/ui/maps/gui-materializer/gm_tick.js:18 · js/ui/maps/gui-mode/gm_map.js:69
- `onTap` ×17 → js/debug/de_knob-master.js:78 · js/input/debug/down/dn_blobs.js:11 · js/input/debug/down/dn_blobs.js:25 · js/input/debug/down/dn_blobs.js:29 · js/ui/ui_canvas-satellites.js:76 · js/ui/ui_canvas-satellites.js:79 · js/ui/ui_canvas-satellites.js:83 · js/ui/ui_canvas-satellites.js:86 · js/ui/ui_canvas-satellites.js:89 · js/ui/ui_canvas-satellites.js:92 · js/ui/ui_canvas-satellites.js:96 · js/ui/ui_canvas-satellites.js:99 · js/ui/ui_canvas-satellites.js:102 · js/ui/ui_canvas-satellites.js:106 · js/ui/ui_canvas-satellites.js:112 · js/ui/ui_canvas-satellites.js:116 · js/ui/ui_canvas-satellites.js:120
- `get` ×15 → js/buttons/bu_button-registry.js:79 · js/core/governor/gv_overrides.js:154 · js/core/governor/gv_promote.js:60 · js/core/governor/gv_registry.js:37 · js/core/governor/gv_registry.js:73 · js/core/governor/gv_registry.js:81 · js/core/maps/map-rule/mr_maprule.js:115 · js/debug/de_draw-call-counter.js:108 · js/debug/de_knob-info.js:177 · js/debug/de_knob-manual.js:12 · js/debug/de_memos.js:76 · js/debug/knob-master/km_catalog.js:110 · js/heat/maps/dynamic/ma_burn-map.js:35 · js/input/droplist/dl_core.js:39 · js/ui/maps/ma_knob-list.js:19
- `_seen` ×14 → js/core/co_future-cache.js:14 · js/core/co_ms-probe.js:15 · js/core/maps/map-rule/mr_body-fields.js:69 · js/core/render-pulse/rp_auto-m1.js:19 · js/debug/de_ai-console.js:45 · js/debug/de_console-view.js:13 · js/debug/de_panel.js:76 · js/debug/de_router.js:16 · js/debug/de_work-wheel.js:15 · js/input/in_debug.js:12 · js/physics/maps/dynamic/gravity-field/gf_consts.js:8 · js/ui/maps/ma_gui-materializer.js:12 · js/ui/maps/ma_gui-menubar.js:16 · js/ui/maps/ma_html-gui-editor.js:20
- `hitTest` ×14 → js/debug/controls/cn_button.js:47 · js/debug/controls/cn_checkbox.js:43 · js/debug/controls/cn_color.js:65 · js/debug/controls/cn_dropdown.js:75 · js/debug/controls/cn_knob.js:48 · js/debug/controls/cn_renderer.js:29 · js/debug/controls/cn_reset-button.js:36 · js/debug/controls/cn_slider.js:50 · js/debug/controls/cn_wide-button.js:57 · js/debug/de_master-slider-renderer.js:154 · js/debug/de_panel-info.js:138 · js/debug/panel-master/pm_hit.js:7 · js/debug/panel/pn_hit.js:9 · js/debug/selection-extras/se_layout.js:42
- `isActive` ×14 → js/debug/de_master-slider-renderer.js:30 · js/ui/ui_canvas-satellites.js:75 · js/ui/ui_canvas-satellites.js:78 · js/ui/ui_canvas-satellites.js:82 · js/ui/ui_canvas-satellites.js:85 · js/ui/ui_canvas-satellites.js:88 · js/ui/ui_canvas-satellites.js:91 · js/ui/ui_canvas-satellites.js:95 · js/ui/ui_canvas-satellites.js:98 · js/ui/ui_canvas-satellites.js:101 · js/ui/ui_canvas-satellites.js:104 · js/ui/ui_canvas-satellites.js:110 · js/ui/ui_canvas-satellites.js:114 · js/ui/ui_canvas-satellites.js:119
- `isOn` ×13 → js/core/render-pulse/rp_adapt.js:32 · js/core/render-pulse/rp_auto-m1.js:64 · js/core/render-pulse/rp_red.js:55 · js/debug/ai/split/sp_view.js:25 · js/debug/de_map-overlays.js:24 · js/debug/knob-master/km_probe.js:68 · js/input/in_virtual-keyboard.js:116 · js/rendering/re_alpha-play.js:39 · js/rendering/re_noise-mask.js:89 · js/rendering/re_partial.js:99 · js/ui/ui_canvas-satellites.js:105 · js/ui/ui_canvas-satellites.js:111 · js/ui/ui_canvas-satellites.js:115
- `_seenKeys` ×12 → js/core/co_dormancy.js:12 · js/debug/ai/ai_curve.js:12 · js/debug/de_auto-tuner.js:12 · js/debug/de_export-config.js:11 · js/debug/de_panel-master.js:10 · js/debug/de_selection-panel-extras.js:11 · js/debug/de_stats-lab.js:11 · js/entities/en_noon-titan.js:11 · js/input/maps/static/ma_aims.js:16 · js/physics/maps/dynamic/ma_gravity-field.js:15 · js/rendering/re_debug-renderer.js:19 · js/rendering/re_effects.js:12
- `count` ×12 → js/debug/ai/touch/tc_routes.js:39 · js/debug/de_knob-info.js:183 · js/debug/de_knob-manual.js:18 · js/debug/de_selection-vitals.js:38 · js/debug/knob-master/km_catalog.js:64 · js/debug/knob-master/km_pin.js:61 · js/debug/knob-master/km_probe.js:79 · js/debug/maps/ma_console-pages.js:16 · js/debug/maps/ma_graph-pages.js:37 · js/debug/maps/ma_panel-pages.js:26 · js/tuning/tu_tuning-layer.js:57 · js/ui/ui_update-feed.js:157
- `enabled` ×12 → js/core/co_mem-probe.js:119 · js/core/governor/gv_cache.js:7 · js/core/governor/gv_trail.js:7 · js/core/governors/go_resolution-governor.js:38 · js/core/maps/map-rule/mr_body-fields.js:30 · js/core/maps/map-rule/mr_loose-fields.js:13 · js/debug/de_trajectory-preview.js:26 · js/input/in_aims.js:19 · js/input/in_keyboard.js:145 · js/physics/maps/dynamic/gravity-field/gf_state.js:64 · js/physics/maps/static/ma_sun-grav-map.js:31 · js/rendering/effects/ef_nova.js:37
- `set` ×12 → js/core/governor/gv_gain.js:135 · js/core/governor/gv_overrides.js:66 · js/core/governor/gv_promote.js:64 · js/core/governor/gv_registry.js:74 · js/core/governor/gv_registry.js:103 · js/debug/de_draw-call-counter.js:121 · js/debug/de_memos.js:82 · js/debug/measure/mx_board.js:66 · js/heat/maps/dynamic/ma_burn-map.js:28 · js/paint/pt_painting-state.js:20 · js/rendering/re_alpha-play.js:56 · js/ui/maps/ma_page-contexts.js:296
- `draw` ×11 → js/debug/de_panel-trail.js:86 · js/debug/de_stat-charts.js:141 · js/debug/knob-master/km_page.js:314 · js/debug/router/dr_draw.js:16 · js/debug/selection-extras/se_draw.js:29 · js/rendering/effects/ef_ash-overlay.js:87 · js/rendering/effects/ef_heat-sparkles.js:38 · js/rendering/effects/ef_nova.js:222 · js/rendering/re_dot-atlas-renderer.js:58 · js/rendering/re_dot-atlas.js:127 · js/ui/light_tuning_layer.js:81
- `load` ×11 → js/core/co_atlas-ledger.js:48 · js/core/co_prefs-store.js:169 · js/debug/auto-tuner/at_state.js:25 · js/debug/de_benchmark.js:139 · js/debug/knob-master/km_master.js:180 · js/debug/knob-master/km_pin.js:39 · js/debug/stats-lab/sl_rows.js:81 · js/input/in_hotkey-map.js:25 · js/rendering/re_noise-mask.js:96 · js/ui/maps/ma_knob-list.js:40 · js/ui/ui_session-clock.js:11
- `close` ×10 → js/debug/ai/ai_shell.js:36 · js/debug/ai/legend/lg_view.js:51 · js/debug/de_button-rebind.js:84 · js/debug/de_check-list.js:71 · js/debug/de_sat-blobs.js:27 · js/debug/de_stats-editor.js:98 · js/debug/de_tetris-fan.js:40 · js/debug/fps-piano/fp_piano.js:81 · js/debug/measure/mx_run.js:158 · js/ui/maps/menubar/mb_mount.js:234
- `constructor` ×10 → js/core/governor/gv_class.js:15 · js/core/maps/ma_field-grid.js:6 · js/core/maps/map-rule/mr_renter.js:9 · js/debug/de_draw-call-counter.js:93 · js/debug/de_graph-bake.js:19 · js/debug/de_graph-panel.js:11 · js/debug/de_panel.js:18 · js/debug/de_stats.js:7 · js/rendering/re_pixel-verse.js:12 · js/ui/ui_update-pop.js:22
- `dial` ×10 → js/input/droplist/dl_camera.js:53 · js/input/droplist/dl_camera.js:59 · js/input/droplist/dl_camera.js:65 · js/input/droplist/dl_camera.js:79 · js/input/droplist/dl_debug.js:60 · js/input/droplist/dl_debug.js:68 · js/input/droplist/dl_system.js:130 · js/input/droplist/dl_system.js:136 · js/input/droplist/dl_system.js:142 · js/input/droplist/dl_system.js:148
- `dialed` ×10 → js/input/droplist/dl_camera.js:52 · js/input/droplist/dl_camera.js:58 · js/input/droplist/dl_camera.js:64 · js/input/droplist/dl_camera.js:78 · js/input/droplist/dl_debug.js:57 · js/input/droplist/dl_debug.js:65 · js/input/droplist/dl_system.js:129 · js/input/droplist/dl_system.js:135 · js/input/droplist/dl_system.js:141 · js/input/droplist/dl_system.js:147
- `enter` ×10 → js/input/droplist/dl_camera.js:54 · js/input/droplist/dl_camera.js:60 · js/input/droplist/dl_camera.js:66 · js/input/droplist/dl_camera.js:80 · js/input/droplist/dl_debug.js:61 · js/input/droplist/dl_debug.js:69 · js/input/droplist/dl_system.js:131 · js/input/droplist/dl_system.js:137 · js/input/droplist/dl_system.js:143 · js/input/droplist/dl_system.js:149
- `getBounds` ×10 → js/debug/controls/cn_button.js:58 · js/debug/controls/cn_checkbox.js:51 · js/debug/controls/cn_color.js:91 · js/debug/controls/cn_dropdown.js:95 · js/debug/controls/cn_knob.js:58 · js/debug/controls/cn_renderer.js:43 · js/debug/controls/cn_reset-button.js:44 · js/debug/controls/cn_slider.js:70 · js/debug/controls/cn_wide-button.js:73 · js/debug/panel-master/pm_hit.js:93
- `handleDown` ×10 → js/debug/de_button-rebind.js:175 · js/debug/fps-piano/fp_input.js:23 · js/input/debug/id_down.js:17 · js/input/in_buttons.js:10 · js/input/in_camera.js:37 · js/input/in_config-menu.js:10 · js/input/in_planet.js:30 · js/input/in_selection-tool.js:62 · js/input/in_ui.js:181 · js/ui/ui_canvas-satellites.js:193
- `index` ×10 → js/core/co_anim-ops.js:127 · js/core/maps/ma_field-grid.js:43 · js/debug/maps/ma_console-pages.js:13 · js/debug/maps/ma_console-pages.js:14 · js/debug/maps/ma_graph-pages.js:34 · js/debug/maps/ma_graph-pages.js:35 · js/debug/maps/ma_panel-pages.js:23 · js/debug/maps/ma_panel-pages.js:24 · js/debug/measure/mx_pages.js:183 · js/rendering/re_partial.js:100
- `list` ×10 → js/buttons/bu_button-registry.js:80 · js/core/co_gate.js:30 · js/core/maps/map-rule/mr_maprule.js:119 · js/debug/knob-master/km_catalog.js:109 · js/debug/knob-master/km_pin.js:60 · js/debug/knob-master/km_select.js:124 · js/input/droplist/dl_core.js:40 · js/input/in_hotkey-map.js:38 · js/input/in_keyboard.js:119 · js/ui/maps/ma_knob-list.js:17
- `report` ×10 → js/core/co_event-schedule.js:74 · js/core/co_post-buffer.js:237 · js/core/co_scale.js:141 · js/core/governor/gv_gain.js:169 · js/debug/de_ai-plan.js:196 · js/debug/de_knob-master.js:117 · js/debug/de_ops-ledger.js:77 · js/debug/knob-master/km_master.js:221 · js/main/mn_veil.js:86 · js/ui/ui_bake.js:47
- `active` ×9 → js/core/future-cache/fc_query.js:20 · js/core/governor/gv_gain.js:113 · js/debug/de_physics-counter.js:58 · js/debug/knob-master/km_input.js:95 · js/input/in_selection-tool.js:36 · js/input/maps/static/ma_aims-profiles.js:74 · js/physics/maps/dynamic/gravity-field/gf_state.js:66 · js/ui/light_tuning_layer.js:79 · js/ui/maps/ma_page-contexts.js:307
- `isOpen` ×9 → js/debug/ai/legend/lg_view.js:37 · js/debug/de_button-rebind.js:86 · js/debug/de_check-list.js:60 · js/debug/de_tetris-fan.js:38 · js/debug/fps-piano/fp_piano.js:47 · js/debug/knob-master/km_page.js:176 · js/debug/knob-master/km_page.js:201 · js/ui/maps/ma_page-contexts.js:295 · js/ui/maps/menubar/mb_mount.js:240
- `open` ×9 → js/debug/ai/ai_shell.js:28 · js/debug/ai/legend/lg_view.js:45 · js/debug/de_check-list.js:64 · js/debug/de_knob-master.js:72 · js/debug/de_sat-blobs.js:38 · js/debug/de_stats-editor.js:102 · js/debug/de_tetris-fan.js:98 · js/debug/fps-piano/fp_piano.js:72 · js/ui/maps/ma_page-contexts.js:294
- `save` ×9 → js/core/co_prefs-store.js:157 · js/debug/auto-tuner/at_state.js:35 · js/debug/de_benchmark.js:212 · js/debug/knob-master/km_master.js:158 · js/debug/knob-master/km_pin.js:32 · js/input/in_hotkey-map.js:32 · js/ui/maps/gui-editor/ge_shell.js:98 · js/ui/ui_config-menu.js:106 · js/ui/ui_session-clock.js:12
- `stats` ×9 → js/core/co_gate.js:36 · js/core/co_que-ops.js:91 · js/core/ms-probe/ms_record.js:40 · js/debug/ai/ai_stats.js:10 · js/debug/fps-piano/fp_stats.js:20 · js/debug/history/hi_store.js:150 · js/debug/history/hi_todo.js:164 · js/debug/measure/mx_pages.js:220 · js/ui/maps/ma_knob-list.js:22
- `handleUp` ×8 → js/debug/fps-piano/fp_input.js:142 · js/input/debug/id_up.js:15 · js/input/in_buttons.js:29 · js/input/in_camera.js:58 · js/input/in_planet.js:73 · js/input/in_selection-tool.js:118 · js/input/in_ui.js:206 · js/ui/ui_canvas-satellites.js:233
- `release` ×8 → js/core/co_atlas-ledger.js:32 · js/core/co_mem-probe.js:151 · js/debug/flow/fl_port.js:75 · js/debug/fps-piano/fp_port.js:76 · js/debug/work-wheel/ww_life.js:89 · js/input/in_virtual-keyboard.js:184 · js/ui/maps/ma_panel-port.js:47 · js/ui/virtual/vs_port.js:72
- `STATE` ×8 → js/core/dormancy/dm_state.js:3 · js/debug/auto-tuner/at_state.js:7 · js/debug/panel/pn_state.js:3 · js/debug/selection-extras/se_state.js:6 · js/entities/noon-titan/nt_state.js:5 · js/physics/maps/dynamic/gravity-field/gf_state.js:8 · js/rendering/effects-module/em_state.js:5 · js/ui/maps/menubar/mb_state.js:5
- `update` ×8 → js/core/governor/gv_physics.js:75 · js/debug/de_trajectory-preview.js:46 · js/debug/selection-extras/se_update.js:10 · js/heat/maps/dynamic/ma_burn-map.js:65 · js/input/in_selection-tool.js:171 · js/paint/pt_painting-button.js:18 · js/physics/maps/dynamic/gravity-field/gf_update.js:12 · js/physics/maps/static/ma_sun-grav-map.js:56
- `handleMove` ×7 → js/debug/fps-piano/fp_input.js:105 · js/input/debug/id_move.js:15 · js/input/in_camera.js:49 · js/input/in_planet.js:46 · js/input/in_selection-tool.js:96 · js/input/in_ui.js:194 · js/ui/ui_canvas-satellites.js:223
- `LS_KEY` ×7 → js/debug/de_check-list.js:4 · js/debug/de_ink.js:28 · js/debug/history/hi_store.js:6 · js/debug/history/hi_todo.js:6 · js/debug/stats-lab/sl_util.js:5 · js/input/in_hotkey-map.js:5 · js/ui/maps/gui-editor/ge_util.js:13
- `all` ×6 → js/core/ms-probe/ms_read.js:9 · js/debug/de_memos.js:80 · js/debug/history/hi_store.js:55 · js/debug/history/hi_todo.js:147 · js/debug/measure/mx_pages.js:193 · js/input/maps/static/ma_aims-profiles.js:81
- `BASE` ×6 → js/config/cf_config-index.js:68 · js/core/governor/gv_input.js:10 · js/core/governor/gv_physics.js:34 · js/core/governor/gv_render.js:12 · js/debug/de_panel-style.js:7 · js/ui/maps/ma_knob-list.js:6
- `claim` ×6 → js/debug/flow/fl_port.js:59 · js/debug/fps-piano/fp_port.js:60 · js/debug/work-wheel/ww_life.js:69 · js/input/debug/down/dn_claim.js:24 · js/ui/maps/ma_panel-port.js:32 · js/ui/virtual/vs_port.js:56
- `declare` ×6 → js/core/co_atlas-ledger.js:25 · js/core/co_gate.js:8 · js/core/co_mem-probe.js:134 · js/core/co_post-buffer.js:60 · js/core/maps/map-rule/mr_maprule.js:108 · js/main/mn_veil.js:47
- `doNext` ×6 → js/debug/maps/ma_console-pages.js:65 · js/debug/maps/ma_console-pages.js:66 · js/debug/maps/ma_graph-pages.js:86 · js/debug/maps/ma_graph-pages.js:87 · js/debug/maps/ma_panel-pages.js:75 · js/debug/maps/ma_panel-pages.js:76
- `doPrev` ×6 → js/debug/maps/ma_console-pages.js:67 · js/debug/maps/ma_console-pages.js:68 · js/debug/maps/ma_graph-pages.js:88 · js/debug/maps/ma_graph-pages.js:89 · js/debug/maps/ma_panel-pages.js:77 · js/debug/maps/ma_panel-pages.js:78
- `face` ×6 → js/debug/de_status-badges.js:44 · js/debug/de_status-badges.js:135 · js/input/droplist/dl_keys.js:25 · js/input/droplist/dl_render-path.js:28 · js/input/droplist/dl_system.js:245 · js/input/droplist/dl_system.js:254
- `has` ×6 → js/core/governor/gv_registry.js:40 · js/debug/de_knob-info.js:182 · js/debug/de_knob-manual.js:17 · js/debug/de_memos.js:78 · js/debug/knob-master/km_pin.js:59 · js/debug/knob-master/km_select.js:123
- `invalidate` ×6 → js/core/co_event-schedule.js:47 · js/core/co_que-ops.js:73 · js/core/future-cache/fc_play.js:74 · js/debug/de_panel-snap-guides.js:148 · js/debug/de_panel-trail.js:160 · js/debug/fps-piano/fp_state.js:38
- `mode` ×6 → js/core/governors/go_gui-governor.js:11 · js/debug/checks/ck_clip-probe.js:90 · js/debug/de_ghost-view.js:18 · js/input/in_aims.js:22 · js/input/maps/static/ma_aims-edge.js:39 · js/ui/ui_selection-focus.js:30
- `renter` ×6 → js/core/maps/map-rule/mr_collision-fields.js:8 · js/core/maps/map-rule/mr_force-field.js:10 · js/core/maps/map-rule/mr_impact-field.js:8 · js/core/maps/map-rule/mr_loose-fields.js:8 · js/core/maps/map-rule/mr_nova-fields.js:10 · js/core/maps/map-rule/mr_plane-fields.js:7
- `RING` ×6 → js/debug/de_fps-counter.js:4 · js/debug/de_vsync-probe.js:6 · js/debug/piano/pi_input.js:6 · js/debug/piano/pi_physics.js:6 · js/debug/piano/pi_texture.js:6 · js/debug/stats-lab/sl_util.js:11
- `score` ×6 → js/debug/ai/grow/gr_plan.js:51 · js/debug/ai/grow/gr_plan.js:59 · js/debug/ai/grow/gr_plan.js:67 · js/debug/ai/grow/gr_plan.js:77 · js/debug/ai/grow/gr_plan.js:88 · js/debug/ai/grow/gr_plan.js:97
- `value` ×6 → js/core/governor/gv_class.js:178 · js/core/governor/gv_overrides.js:184 · js/core/governor/gv_overrides.js:185 · js/core/governors/go_master-governor.js:41 · js/debug/knob-master/km_catalog.js:125 · js/ui/maps/ma_knob-list.js:113
- `_enabled` ×5 → js/core/render-pulse/rp_adapt.js:9 · js/core/render-pulse/rp_auto-m1.js:14 · js/core/render-pulse/rp_red.js:11 · js/input/in_aims.js:14 · js/input/in_keyboard.js:20
- `_f` ×5 → js/core/co_state-cache.js:15 · js/debug/ai/ai_history.js:13 · js/debug/ai/ai_util.js:109 · js/debug/ai/history/hs_panel.js:21 · js/debug/measure/mx_bake.js:10
- `_last` ×5 → js/core/co_mem-probe.js:107 · js/core/render-pulse/rp_adapt.js:17 · js/core/render-pulse/rp_auto-m1.js:26 · js/core/render-pulse/rp_checkup.js:5 · js/debug/de_ops-ledger.js:10
- `_read` ×5 → js/debug/de_bench-schedule.js:20 · js/debug/history/hi_store.js:13 · js/debug/history/hi_todo.js:34 · js/debug/profile/pr_store.js:12 · js/debug/stats-lab/sl_util.js:28
- `add` ×5 → js/core/governor/gv_class.js:77 · js/debug/de_physics-counter.js:60 · js/debug/history/hi_store.js:25 · js/debug/history/hi_todo.js:45 · js/tuning/tu_tuning-layer.js:22
- `apply` ×5 → js/camera/ca_camera.js:24 · js/core/co_prefs-store.js:100 · js/core/governor/gv_gain.js:162 · js/debug/de_panel-style.js:31 · js/ui/maps/gui-mode/gm_map.js:74
- `beginFrame` ×5 → js/core/co_que-ops.js:21 · js/core/co_render-pulse.js:161 · js/debug/de_draw-call-counter.js:23 · js/debug/de_vsync-probe.js:65 · js/rendering/re_accumulator.js:186
- `disable` ×5 → js/core/render-pulse/rp_adapt.js:48 · js/core/render-pulse/rp_auto-m1.js:81 · js/core/render-pulse/rp_red.js:84 · js/input/in_aims.js:48 · js/input/in_keyboard.js:158
- `enable` ×5 → js/core/render-pulse/rp_adapt.js:38 · js/core/render-pulse/rp_auto-m1.js:70 · js/core/render-pulse/rp_red.js:63 · js/input/in_aims.js:42 · js/input/in_keyboard.js:147
- `ensure` ×5 → js/debug/de_check-list.js:32 · js/debug/de_graph-bake.js:39 · js/debug/de_graph-bake.js:152 · js/debug/de_slider-atlas.js:191 · js/rendering/re_sun-bake.js:40
- `held` ×5 → js/core/render-pulse/rp_red.js:60 · js/debug/piano/pi_input.js:132 · js/debug/piano/pi_physics.js:126 · js/debug/piano/pi_texture.js:108 · js/input/in_keyboard.js:17
- `hosted` ×5 → js/debug/flow/fl_port.js:81 · js/debug/fps-piano/fp_port.js:82 · js/debug/work-wheel/ww_life.js:100 · js/ui/maps/ma_panel-port.js:52 · js/ui/virtual/vs_port.js:73
- `isManual` ×5 → js/core/governor/gv_overrides.js:177 · js/core/governor/gv_overrides.js:186 · js/debug/knob-master/km_catalog.js:130 · js/debug/panel/pn_summary.js:32 · js/ui/maps/ma_knob-list.js:111
- `KEY` ×5 → js/core/co_prefs-store.js:7 · js/debug/de_bench-schedule.js:4 · js/debug/knob-master/km_pin.js:25 · js/debug/profile/pr_store.js:4 · js/ui/ui_session-clock.js:3
- `layout` ×5 → js/debug/fps-piano/fp_layout.js:117 · js/debug/knob-master/km_page.js:205 · js/debug/router/dr_layout.js:8 · js/debug/selection-extras/se_layout.js:7 · js/ui/maps/gui-editor/ge_layout.js:7
- `mark` ×5 → js/core/co_render-pulse.js:242 · js/core/maps/map-rule/mr_collision-fields.js:14 · js/core/maps/map-rule/mr_loose-fields.js:22 · js/core/maps/map-rule/mr_plane-fields.js:19 · js/debug/de_bench-schedule.js:52
- `move` ×5 → js/debug/knob-master/km_input.js:67 · js/debug/knob-master/km_pin.js:84 · js/input/debug/id_move.js:14 · js/input/maps/static/aims/am_state.js:69 · js/rendering/re_pixel-verse.js:98
- `PAD` ×5 → js/debug/de_panel-info.js:10 · js/debug/de_sat-blobs.js:8 · js/debug/knob-master/km_page.js:74 · js/ui/maps/ma_panel-port.js:8 · js/ui/ui_update-pop.js:14
- `register` ×5 → js/buttons/bu_button-registry.js:10 · js/core/co_anim-ops.js:41 · js/core/governor/gv_registry.js:33 · js/input/droplist/dl_core.js:21 · js/input/maps/static/aims/am_register.js:10
- `resetAll` ×5 → js/core/governor/gv_gain.js:144 · js/core/governors/go_governor-profiles.js:60 · js/core/ms-probe/ms_read.js:20 · js/debug/de_trail-profiles.js:25 · js/debug/router/dr_layout.js:109
- `SECTIONS` ×5 → js/core/co_mem-probe.js:18 · js/debug/flow/fl_port.js:26 · js/debug/fps-piano/fp_port.js:26 · js/debug/maps/ma_ai-templates.js:42 · js/ui/virtual/vs_constants.js:44
- `series` ×5 → js/debug/de_graph-panel.js:54 · js/debug/de_stats.js:21 · js/debug/de_stats.js:65 · js/debug/de_vsync-probe.js:264 · js/debug/stats-lab/sl_read.js:49
- `shell` ×5 → js/debug/ai/ai_shell.js:10 · js/debug/console-view/cv_shell.js:7 · js/debug/router/dr_shell.js:58 · js/ui/maps/gui-editor/ge_shell.js:10 · js/ui/maps/gui-materializer/gm_shell.js:11
- `show` ×5 → js/debug/de_knob-master.js:74 · js/debug/de_status-badges.js:61 · js/debug/de_status-badges.js:152 · js/debug/measure/mx_board.js:57 · js/rendering/effects/ef_nova.js:38
- `step` ×5 → js/boot/bo_paster.js:79 · js/core/governor/gv_physics.js:19 · js/debug/console-view/cv_rows.js:77 · js/main/mn_veil.js:56 · js/ui/ui_update-pop.js:117
- `x` ×5 → js/camera/ca_camera.js:40 · js/debug/work-wheel/ww_render.js:147 · js/input/debug/id_state.js:17 · js/input/maps/static/aims/am_state.js:28 · js/ui/maps/ma_panel-port.js:167
- `y` ×5 → js/camera/ca_camera.js:41 · js/debug/work-wheel/ww_render.js:148 · js/input/debug/id_state.js:18 · js/input/maps/static/aims/am_state.js:29 · js/ui/maps/ma_panel-port.js:168
- `_canvas` ×4 → js/input/in_aims.js:10 · js/rendering/effects/ef_body-glow-bake.js:21 · js/rendering/re_sun-atlas.js:35 · js/rendering/re_sun-bake.js:19
- `_consoleMode` ×4 → js/debug/console-view/cv_shell.js:14 · js/debug/router/dr_shell.js:78 · js/debug/router/dr_shell.js:79 · js/ui/ui_update-feed.js:56
- `_ensure` ×4 → js/core/maps/map-rule/mr_body-fields.js:17 · js/debug/de_panel-trail.js:38 · js/rendering/re_partial.js:83 · js/ui/ui_update-feed.js:71
- `_load` ×4 → js/debug/de_button-rebind.js:36 · js/debug/de_check-list.js:16 · js/debug/de_memos.js:12 · js/ui/maps/gui-editor/ge_shell.js:170
- `_measure` ×4 → js/debug/ai/ai_stats.js:49 · js/debug/de_benchmark.js:271 · js/debug/work-wheel/ww_measure.js:52 · js/ui/maps/gui-editor/ge_grid.js:27
- `_r` ×4 → js/core/co_atlas-ledger.js:11 · js/heat/maps/dynamic/ma_burn-map.js:8 · js/physics/maps/dynamic/gravity-field/gf_state.js:13 · js/physics/maps/static/ma_sun-grav-map.js:19
- `_save` ×4 → js/debug/de_button-rebind.js:42 · js/debug/de_check-list.js:26 · js/debug/stats-lab/sl_rows.js:77 · js/ui/maps/gui-editor/ge_shell.js:172
- `_step` ×4 → js/core/governor/gv_class.js:107 · js/core/governors/go_resolution-governor.js:83 · js/debug/auto-tuner/at_step.js:43 · js/debug/de_panel-arrange.js:116
- `_tick` ×4 → js/core/que-ops/qo_tick.js:13 · js/debug/measure/mx_run.js:123 · js/input/in_keyboard.js:50 · js/ui/maps/gui-materializer/gm_tick.js:19
- `_write` ×4 → js/debug/de_bench-schedule.js:33 · js/debug/history/hi_store.js:17 · js/debug/history/hi_todo.js:38 · js/debug/profile/pr_store.js:18
- `down` ×4 → js/debug/knob-master/km_input.js:57 · js/debug/piano/pi_input.js:86 · js/input/debug/id_down.js:16 · js/input/maps/static/aims/am_state.js:47
- `frameIndex` ×4 → js/debug/de_graph-bake.js:105 · js/debug/de_slider-atlas.js:96 · js/debug/de_slider-atlas.js:138 · js/debug/de_slider-atlas.js:178
- `getDebugInfo` ×4 → js/core/co_que-ops.js:57 · js/debug/de_check-list.js:296 · js/debug/de_ghost-view.js:83 · js/debug/de_ops-ledger.js:107
- `grid` ×4 → js/debug/ai/ai_ops.js:125 · js/heat/maps/dynamic/ma_burn-map.js:24 · js/physics/maps/dynamic/gravity-field/gf_state.js:36 · js/ui/maps/gui-editor/ge_grid.js:7
- `HOLD_MS` ×4 → js/core/governors/go_resolution-governor.js:13 · js/input/maps/static/aims/am_state.js:15 · js/ui/ui_canvas-satellites.js:14 · js/ui/ui_update-pop.js:10
- `LADDER` ×4 → js/core/governors/go_resolution-governor.js:7 · js/debug/ai/ai_prime.js:49 · js/debug/checks/ck_clip-probe.js:15 · js/debug/work-wheel/ww_util.js:12
- `mount` ×4 → js/debug/ai/split/sp_view.js:33 · js/debug/measure/mx_board.js:20 · js/ui/maps/menubar/mb_mount.js:7 · js/ui/ui_update-pop.js:81
- `onDown` ×4 → js/debug/work-wheel/ww_input.js:6 · js/input/maps/static/ma_aims-profiles.js:11 · js/input/maps/static/ma_aims-profiles.js:30 · js/input/maps/static/ma_aims-profiles.js:64
- `onUp` ×4 → js/debug/work-wheel/ww_input.js:34 · js/input/maps/static/ma_aims-profiles.js:17 · js/input/maps/static/ma_aims-profiles.js:41 · js/input/maps/static/ma_aims-profiles.js:66
- `page` ×4 → js/debug/maps/ma_console-pages.js:17 · js/debug/maps/ma_graph-pages.js:38 · js/debug/maps/ma_panel-pages.js:27 · js/debug/measure/mx_pages.js:185
- `pressure` ×4 → js/core/co_que-ops.js:94 · js/core/governor/gv_class.js:191 · js/core/governors/go_master-governor.js:49 · js/input/in_keyboard.js:141
- `push` ×4 → js/core/co_state-cache.js:76 · js/debug/de_stats.js:13 · js/debug/de_stats.js:51 · js/ui/ui_update-feed.js:113
- `rows` ×4 → js/core/co_anim-ops.js:160 · js/debug/console-view/cv_rows.js:9 · js/debug/stats-lab/sl_rows.js:11 · js/ui/ui_update-feed.js:50
- `run` ×4 → js/debug/ai/ai_shell.js:344 · js/debug/de_benchmark.js:391 · js/debug/de_button-rebind.js:69 · js/debug/de_stats-export.js:27
- `sample` ×4 → js/debug/de_fps-detail.js:97 · js/debug/de_ops-ledger.js:37 · js/debug/de_panel-arrange.js:19 · js/debug/export-config/ec_capture.js:49
- `section` ×4 → js/debug/fps-piano/fp_layout.js:132 · js/debug/knob-master/km_master.js:196 · js/debug/maps/ma_console-pages.js:22 · js/input/droplist/dl_core.js:19
- `_anchor` ×3 → js/core/co_anim-ops.js:33 · js/debug/ai/ai_power.js:9 · js/debug/work-wheel/ww_render.js:141
- `_announce` ×3 → js/debug/maps/ma_console-pages.js:61 · js/debug/maps/ma_graph-pages.js:82 · js/debug/maps/ma_panel-pages.js:71
- `_cut` ×3 → js/core/render-pulse/rp_red.js:21 · js/debug/de_benchmark.js:110 · js/debug/measure/mx_bake.js:18
- `_guiEditMode` ×3 → js/debug/console-view/cv_shell.js:18 · js/debug/router/dr_shell.js:84 · js/debug/router/dr_shell.js:85
- `_header` ×3 → js/debug/fps-piano/fp_port.js:172 · js/debug/knob-master/km_strip.js:26 · js/debug/measure/mx_pages.js:54
- `_hosts` ×3 → js/debug/flow/fl_port.js:41 · js/debug/fps-piano/fp_port.js:51 · js/ui/virtual/vs_port.js:28
- `_kb` ×3 → js/debug/ai/ai_share.js:29 · js/debug/ai/share/sh_tray.js:26 · js/input/in_key-health.js:30
- `_lastPaint` ×3 → js/core/render-pulse/rp_adapt.js:14 · js/core/render-pulse/rp_auto-m1.js:23 · js/core/render-pulse/rp_red.js:12
- `_on` ×3 → js/core/co_post-buffer.js:29 · js/debug/knob-master/km_probe.js:62 · js/physics/tick/pt_phase.js:8
- `_paint` ×3 → js/debug/measure/mx_run.js:139 · js/main/mn_veil.js:105 · js/ui/virtual/vs_port.js:89
- `_render` ×3 → js/debug/de_check-list.js:85 · js/ui/maps/gui-editor/ge_render.js:8 · js/ui/maps/gui-materializer/gm_tick.js:63
- `_rows` ×3 → js/debug/knob-master/km_catalog.js:36 · js/debug/knob-master/km_page.js:100 · js/debug/stats-lab/sl_rows.js:6
- `_seq` ×3 → js/core/render-pulse/rp_adapt.js:16 · js/core/render-pulse/rp_auto-m1.js:25 · js/debug/de_graph-panel.js:8
- `_statsMode` ×3 → js/debug/console-view/cv_shell.js:16 · js/debug/router/dr_shell.js:81 · js/debug/router/dr_shell.js:82
- `_store` ×3 → js/core/future-cache/fc_state.js:62 · js/debug/de_ink.js:85 · js/ui/ui_bake.js:8
- `_timer` ×3 → js/debug/de_memos.js:8 · js/debug/knob-master/km_input.js:39 · js/debug/profile/pr_store.js:20
- `_window` ×3 → js/core/co_post-buffer.js:32 · js/core/render-pulse/rp_adapt.js:11 · js/core/render-pulse/rp_auto-m1.js:16
- `bind` ×3 → js/debug/knob-master/km_input.js:55 · js/input/in_hotkey-map.js:47 · js/input/in_keyboard.js:113
- `build` ×3 → js/boot/bo_paster.js:40 · js/debug/knob-master/km_catalog.js:70 · js/debug/knob-master/km_master.js:109
- `cancel` ×3 → js/debug/de_panel-arrange.js:137 · js/debug/de_trajectory-preview.js:164 · js/debug/knob-master/km_input.js:93
- `capture` ×3 → js/debug/export-config/ec_capture.js:33 · js/debug/fps-piano/fp_input.js:12 · js/input/debug/down/dn_claim.js:8
- `clamp` ×3 → js/core/co_math.js:6 · js/debug/de_panel-style.js:21 · js/input/maps/static/ma_aims-edge.js:73
- `clearAll` ×3 → js/core/co_gate.js:18 · js/core/governors/go_tween-governor.js:51 · js/rendering/re_dot-atlas-renderer.js:101
- `config` ×3 → js/core/co_config.js:3 · js/core/co_que-ops.js:92 · js/ui/virtual/vs_port.js:47
- `copy` ×3 → js/debug/de_panel-info.js:149 · js/debug/de_stats-export.js:86 · js/debug/export-config/ec_deliver.js:5
- `cycleMode` ×3 → js/input/droplist/dl_core.js:75 · js/input/in_selection-tool.js:46 · js/input/maps/static/ma_aims-edge.js:43
- `debugDraw` ×3 → js/heat/maps/dynamic/ma_burn-map.js:99 · js/input/in_aims.js:60 · js/input/maps/static/aims/am_debug.js:10
- `device` ×3 → js/debug/de_bench-schedule.js:59 · js/debug/de_stats-export.js:16 · js/debug/export-config/ec_report.js:62
- `drop` ×3 → js/debug/measure/mx_pages.js:201 · js/ui/maps/gui-editor/ge_drop.js:12 · js/ui/ui_bake.js:44
- `emit` ×3 → js/debug/knob-master/km_pin.js:30 · js/debug/knob-master/km_select.js:51 · js/rendering/effects/ef_burning-particles.js:10
- `endFrame` ×3 → js/core/co_render-pulse.js:256 · js/debug/de_draw-call-counter.js:41 · js/debug/de_vsync-probe.js:95
- `fractionLabel` ×3 → js/core/governor/gv_input.js:30 · js/core/governor/gv_physics.js:54 · js/core/governor/gv_render.js:45
- `frame` ×3 → js/core/co_cycle-meter.js:20 · js/debug/ai/ai_frame.js:11 · js/debug/piano/pi_physics.js:57
- `FRAMES` ×3 → js/debug/ai/grow/gr_search.js:10 · js/debug/de_slider-atlas.js:9 · js/rendering/re_noise-mask.js:75
- `frameSkip` ×3 → js/core/governor/gv_input.js:14 · js/core/governor/gv_physics.js:38 · js/core/governor/gv_render.js:29
- `GAP` ×3 → js/debug/de_sat-blobs.js:7 · js/debug/selection-extras/se_metrics.js:3 · js/ui/light_tuning_layer.js:41
- `goto` ×3 → js/debug/maps/ma_console-pages.js:49 · js/debug/maps/ma_graph-pages.js:70 · js/debug/maps/ma_panel-pages.js:59
- `hold` ×3 → js/input/droplist/dl_render-path.js:32 · js/input/droplist/dl_system.js:246 · js/input/droplist/dl_system.js:255
- `hz` ×3 → js/core/co_render-pulse.js:50 · js/core/governor/gv_screen.js:131 · js/core/render-pulse/rp_checkup.js:12
- `keysOn` ×3 → js/core/co_render-pulse.js:154 · js/core/render-pulse/rp_auto-m1.js:65 · js/core/render-pulse/rp_red.js:59
- `LAYOUT` ×3 → js/debug/panel-master/pm_layout.js:5 · js/debug/panel/pn_layout.js:8 · js/debug/selection-extras/se_layout.js:5
- `makeCanvas` ×3 → js/debug/de_panel-snap-guides.js:17 · js/debug/de_panel-trail.js:6 · js/rendering/debug-renderer/dg_util.js:14
- `MASTER` ×3 → js/core/governor/gv_gain.js:59 · js/core/governor/gv_gain.js:114 · js/rendering/debug-renderer/dg_master.js:5
- `MODES` ×3 → js/debug/de_benchmark.js:22 · js/input/in_selection-tool.js:11 · js/ui/maps/gui-mode/gm_modes.js:6
- `onHold` ×3 → js/ui/ui_canvas-satellites.js:80 · js/ui/ui_canvas-satellites.js:107 · js/ui/ui_canvas-satellites.js:117
- `onMove` ×3 → js/input/maps/static/ma_aims-profiles.js:12 · js/input/maps/static/ma_aims-profiles.js:35 · js/input/maps/static/ma_aims-profiles.js:65
- `packOff` ×3 → js/input/droplist/dl_camera.js:47 · js/input/droplist/dl_camera.js:89 · js/input/droplist/dl_debug.js:46
- `pageId` ×3 → js/debug/maps/ma_console-pages.js:18 · js/debug/maps/ma_graph-pages.js:39 · js/debug/maps/ma_panel-pages.js:28
- `pageName` ×3 → js/debug/maps/ma_console-pages.js:19 · js/debug/maps/ma_graph-pages.js:40 · js/debug/maps/ma_panel-pages.js:29
- `pageNum` ×3 → js/debug/maps/ma_console-pages.js:20 · js/debug/maps/ma_graph-pages.js:41 · js/debug/maps/ma_panel-pages.js:30
- `pageOf` ×3 → js/debug/maps/ma_graph-pages.js:43 · js/debug/maps/ma_panel-pages.js:32 · js/debug/router/dr_faces.js:71
- `pages` ×3 → js/debug/router/dr_modes.js:112 · js/ui/maps/ma_page-contexts.js:153 · js/ui/maps/ma_page-contexts.js:312
- `PAGES` ×3 → js/debug/maps/ma_panel-pages.js:4 · js/debug/router/dr_faces.js:45 · js/ui/maps/ma_page-contexts.js:137
- `paint` ×3 → js/core/co_cycle-meter.js:39 · js/debug/de_fps-counter.js:35 · js/ui/maps/gui-materializer/gm_paint.js:7
- `paused` ×3 → js/core/co_state.js:66 · js/core/governors/go_gui-governor.js:16 · js/core/governors/go_tween-governor.js:59
- `pct` ×3 → js/boot/bo_paster.js:185 · js/debug/de_status-badges.js:133 · js/main/mn_veil.js:39
- `pulse` ×3 → js/core/maps/map-rule/mr_impact-field.js:14 · js/core/maps/map-rule/mr_renter.js:113 · js/rendering/sun/su_knobs.js:18
- `ready` ×3 → js/debug/de_graph-bake.js:32 · js/debug/de_status-badges.js:42 · js/physics/maps/static/ma_sun-grav-map.js:33
- `refresh` ×3 → js/core/maps/map-rule/mr_renter.js:143 · js/input/in_aims.js:56 · js/rendering/re_dot-atlas.js:58
- `resize` ×3 → js/core/maps/ma_field-grid.js:18 · js/main/mn_viewport.js:30 · js/rendering/re_accumulator.js:62
- `say` ×3 → js/debug/ai/ai_say.js:8 · js/debug/de_status-badges.js:50 · js/debug/de_status-badges.js:142
- `sectionById` ×3 → js/debug/flow/fl_port.js:31 · js/debug/fps-piano/fp_port.js:44 · js/ui/virtual/vs_port.js:26
- `size` ×3 → js/core/co_event-schedule.js:61 · js/debug/history/hi_store.js:117 · js/debug/knob-master/km_select.js:125
- `snapshot` ×3 → js/debug/export-config/ec_report.js:73 · js/debug/flow/fl_model.js:176 · js/debug/flow/fl_port.js:82
- `stamp` ×3 → js/debug/ai/ai_stamp.js:9 · js/debug/maps/ma_ai-templates.js:27 · js/rendering/re_pixel-verse.js:52
- `start` ×3 → js/debug/ai/touch/tc_routes.js:47 · js/debug/auto-tuner/at_state.js:49 · js/ui/ui_warmup-flow.js:17
- `status` ×3 → js/debug/de_bench-schedule.js:76 · js/debug/measure/mx_run.js:216 · js/paint/pt_painting-state.js:52
- `stop` ×3 → js/debug/ai/touch/tc_routes.js:58 · js/debug/auto-tuner/at_state.js:58 · js/debug/de_benchmark.js:108
- `summary` ×3 → js/debug/de_stats.js:27 · js/debug/de_stats.js:67 · js/debug/profile/pr_store.js:55
- `sync` ×3 → js/debug/console-view/cv_sync.js:6 · js/debug/console-view/cv_sync.js:40 · js/rendering/re_noise-mask.js:235
- `total` ×3 → js/boot/bo_paster.js:183 · js/debug/de_physics-counter.js:65 · js/debug/de_status-badges.js:37
- `turn` ×3 → js/debug/maps/ma_console-pages.js:35 · js/debug/maps/ma_graph-pages.js:57 · js/debug/maps/ma_panel-pages.js:46
- `unbind` ×3 → js/debug/de_button-rebind.js:205 · js/input/in_hotkey-map.js:58 · js/input/in_keyboard.js:135
- `unregister` ×3 → js/core/co_anim-ops.js:77 · js/core/governors/go_master-governor.js:15 · js/input/maps/static/aims/am_map.js:23
- `up` ×3 → js/debug/knob-master/km_input.js:81 · js/input/debug/id_up.js:14 · js/input/maps/static/aims/am_state.js:59
- `w` ×3 → js/debug/fps-piano/fp_const.js:164 · js/debug/fps-piano/fp_const.js:207 · js/ui/maps/gui-editor/ge_io.js:18
- `_bake` ×2 → js/rendering/re_sun-atlas.js:125 · js/rendering/re_sun-bake.js:49
- `_bakeFrame` ×2 → js/debug/work-wheel/ww_measure.js:6 · js/rendering/effects/ef_nova.js:168
- `_blank` ×2 → js/debug/de_bench-schedule.js:16 · js/debug/profile/pr_store.js:7
- `_build` ×2 → js/debug/ai/ai_shell.js:42 · js/debug/ai/legend/lg_view.js:54
- `_debugOn` ×2 → js/debug/de_draw-call-counter.js:4 · js/debug/de_physics-counter.js:4
- `_draw` ×2 → js/debug/de_ghost-view.js:28 · js/ui/ui_update-pop.js:145
- `_EMA` ×2 → js/core/co_post-buffer.js:23 · js/core/que-ops/qo_cost.js:7
- `_entries` ×2 → js/core/co_anim-ops.js:7 · js/input/droplist/dl_core.js:6
- `_frame` ×2 → js/core/que-ops/qo_queue.js:9 · js/ui/maps/gui-materializer/gm_tick.js:133
- `_idCounter` ×2 → js/input/maps/static/aims/am_state.js:22 · js/physics/ph_creation.js:35
- `_keyOf` ×2 → js/rendering/re_sun-atlas.js:84 · js/rendering/re_sun-bake.js:34
- `_lastAt` ×2 → js/debug/flow/fl_port.js:43 · js/ui/virtual/vs_port.js:34
- `_layout` ×2 → js/debug/console-view/cv_shell.js:100 · js/ui/ui_canvas-satellites.js:51
- `_ledger` ×2 → js/core/que-ops/qo_cost.js:6 · js/debug/de_ops-ledger.js:9
- `_maxDefers` ×2 → js/core/co_post-buffer.js:33 · js/core/que-ops/qo_cost.js:52
- `_next` ×2 → js/boot/bo_paster.js:126 · js/ui/ui_update-pop.js:264
- `_now` ×2 → js/core/co_post-buffer.js:295 · js/main/mn_veil.js:97
- `_num` ×2 → js/core/co_anim-ops.js:15 · js/debug/export-config/ec_num.js:4
- `_oneLine` ×2 → js/ui/ui_update-feed.js:31 · js/ui/ui_update-pop.js:328
- `_open` ×2 → js/debug/de_knob-master.js:30 · js/debug/knob-master/km_page.js:102
- `_pending` ×2 → js/debug/ai/ai_clip.js:22 · js/rendering/re_noise-mask.js:260
- `_phaseAt` ×2 → js/core/render-pulse/rp_adapt.js:10 · js/core/render-pulse/rp_auto-m1.js:15
- `_pickWindow` ×2 → js/core/render-pulse/rp_adapt.js:19 · js/core/render-pulse/rp_auto-m1.js:28
- `_place` ×2 → js/input/maps/static/ma_aims-profiles.js:57 · js/ui/ui_update-feed.js:89
- `_probes` ×2 → js/core/ms-probe/ms_entry.js:49 · js/core/ms-probe/ms_read.js:7
- `_push` ×2 → js/debug/measure/mx_run.js:26 · js/ui/ui_update-feed.js:120
- `_rect` ×2 → js/debug/de_panel-arrange.js:40 · js/debug/de_panel-trail.js:72
- `_reset` ×2 → js/core/dormancy/dm_classify.js:148 · js/debug/de_trajectory-preview.js:169
- `_resolve` ×2 → js/input/maps/static/aims/am_resolve.js:9 · js/ui/maps/ma_panel-port.js:56
- `_row` ×2 → js/debug/de_check-list.js:160 · js/debug/de_stats-export.js:9
- `_sample` ×2 → js/debug/ai/ai_stats.js:11 · js/debug/measure/mx_run.js:41
- `_samples` ×2 → js/core/co_mem-probe.js:110 · js/core/render-pulse/rp_adapt.js:12
- `_say` ×2 → js/debug/ai/ai_say.js:9 · js/ui/maps/menubar/mb_bind.js:110
- `_SEED_MS` ×2 → js/core/co_post-buffer.js:24 · js/core/que-ops/qo_cost.js:8
- `_sizeOf` ×2 → js/debug/profile/pr_prefs.js:77 · js/ui/maps/ma_panel-port.js:81
- `_split` ×2 → js/debug/measure/mx_pages.js:71 · js/ui/maps/gui-editor/ge_io.js:76
- `_state` ×2 → js/core/que-ops/qo_config.js:40 · js/input/maps/static/ma_aims-edge.js:7
- `_stats` ×2 → js/debug/ai/ai_stats.js:67 · js/ui/maps/ma_knob-list.js:9
- `_toast` ×2 → js/core/co_prefs-store.js:244 · js/debug/de_check-list.js:288
- `_visible` ×2 → js/debug/de_tetris-fan.js:220 · js/ui/light_tuning_layer.js:44
- `activeProfile` ×2 → js/core/governors/go_governor-profiles.js:77 · js/debug/de_trail-profiles.js:32
- `advance` ×2 → js/rendering/re_noise-mask.js:201 · js/rendering/re_partial.js:209
- `allOff` ×2 → js/debug/de_map-overlays.js:26 · js/debug/knob-master/km_probe.js:78
- `alpha` ×2 → js/debug/de_ghost-view.js:16 · js/rendering/re_alpha-play.js:35
- `applyProfile` ×2 → js/core/governors/go_governor-profiles.js:44 · js/debug/de_trail-profiles.js:17
- `arm` ×2 → js/boot/bo_paster.js:62 · js/debug/measure/mx_run.js:79
- `bake` ×2 → js/debug/measure/mx_bake.js:129 · js/rendering/sun/su_knobs.js:10
- `Bake` ×2 → js/debug/de_graph-bake.js:18 · js/ui/ui_bake.js:10
- `beat` ×2 → js/debug/piano/pi_input.js:149 · js/rendering/re_partial.js:102
- `BEAT_MS` ×2 → js/debug/de_fps-detail.js:17 · js/ui/ui_session-clock.js:8
- `begin` ×2 → js/debug/de_ai-plan.js:48 · js/debug/profile/pr_store.js:34
- `bindings` ×2 → js/debug/de_button-rebind.js:203 · js/input/in_keyboard.js:18
- `BLOB` ×2 → js/debug/de_sat-blobs.js:6 · js/debug/de_tetris-fan.js:10
- `CAP` ×2 → js/debug/de_stats.js:4 · js/debug/measure/mx_bake.js:16
- `census` ×2 → js/core/co_anim-ops.js:131 · js/core/co_atlas-ledger.js:54
- `classify` ×2 → js/core/dormancy/dm_classify.js:10 · js/debug/ai/touch/tc_probe.js:53
- `cleanAll` ×2 → js/ui/maps/gui-editor/ge_layout.js:211 · js/ui/maps/gui-editor/ge_shell.js:101
- `cleanPage` ×2 → js/ui/maps/gui-editor/ge_layout.js:200 · js/ui/maps/gui-editor/ge_shell.js:100
- `coastPct` ×2 → js/debug/piano/pi_physics.js:115 · js/debug/piano/pi_texture.js:93
- `commit` ×2 → js/debug/de_trajectory-preview.js:130 · js/input/in_virtual-keyboard.js:209
- `computeLayout` ×2 → js/debug/de_graph-panel.js:80 · js/debug/panel/pn_layout.js:9
- `contentHeight` ×2 → js/debug/de_panel-info.js:57 · js/debug/knob-master/km_page.js:179
- `countOn` ×2 → js/debug/maps/ma_graph-pages.js:53 · js/debug/maps/ma_panel-pages.js:42
- `counts` ×2 → js/debug/de_check-list.js:54 · js/heat/he_burning-system.js:114
- `CSS` ×2 → js/debug/console-view/cv_util.js:11 · js/debug/de_stats-editor.js:18
- `data` ×2 → js/debug/profile/pr_store.js:24 · js/debug/router/dr_data.js:22
- `DATA` ×2 → js/debug/panel/pn_data.js:7 · js/rendering/debug-renderer/dg_data.js:11
- `DAY` ×2 → js/debug/de_bench-schedule.js:5 · js/debug/history/hi_store.js:8
- `defaultsAll` ×2 → js/ui/maps/gui-editor/ge_layout.js:221 · js/ui/maps/gui-editor/ge_shell.js:103
- `defaultsPage` ×2 → js/ui/maps/gui-editor/ge_layout.js:140 · js/ui/maps/gui-editor/ge_shell.js:102
- `describe` ×2 → js/core/co_event-schedule.js:63 · js/debug/stats-lab/sl_read.js:66
- `dispatch` ×2 → js/input/droplist/dl_core.js:110 · js/input/in_hotkey-map.js:65
- `doAdopt` ×2 → js/debug/work-wheel/ww_knobs.js:39 · js/debug/work-wheel/ww_knobs.js:41
- `doLedger` ×2 → js/boot/bo_paster.js:209 · js/boot/bo_paster.js:210
- `doRepaste` ×2 → js/boot/bo_paster.js:212 · js/boot/bo_paster.js:213
- `doRush` ×2 → js/boot/bo_paster.js:206 · js/boot/bo_paster.js:207
- `doStep` ×2 → js/boot/bo_paster.js:203 · js/boot/bo_paster.js:204
- `doSync` ×2 → js/debug/work-wheel/ww_knobs.js:43 · js/debug/work-wheel/ww_knobs.js:45
- `download` ×2 → js/debug/de_stats-export.js:99 · js/debug/export-config/ec_deliver.js:47
- `dpr` ×2 → js/input/debug/down/dn_knobs.js:51 · js/rendering/re_accumulator.js:287
- `dragging` ×2 → js/debug/knob-master/km_input.js:96 · js/ui/light_tuning_layer.js:157
- `drawAll` ×2 → js/debug/router/dr_draw.js:17 · js/tuning/tu_tuning-layer.js:34
- `drawOverlay` ×2 → js/heat/maps/dynamic/ma_burn-map.js:94 · js/physics/maps/dynamic/gravity-field/gf_overlay.js:7
- `drawRoundedRect` ×2 → js/debug/controls/cn_metrics.js:21 · js/rendering/debug-renderer/dg_shell.js:10
- `drew` ×2 → js/debug/de_vsync-probe.js:42 · js/debug/piano/pi_texture.js:56
- `failed` ×2 → js/debug/de_ops-ledger.js:49 · js/debug/de_status-badges.js:40
- `feedChaos` ×2 → js/core/governor/gv_physics.js:15 · js/core/governor/gv_render.js:16
- `fire` ×2 → js/core/co_event-schedule.js:41 · js/input/maps/static/aims/am_state.js:43
- `fit` ×2 → js/debug/selection-extras/se_state.js:14 · js/ui/maps/gui-editor/ge_fit.js:5
- `floor` ×2 → js/core/governors/go_resolution-governor.js:39 · js/debug/ai/ai_ops.js:126
- `flush` ×2 → js/core/co_que-ops.js:61 · js/debug/de_memos.js:88
- `fps` ×2 → js/boot/bo_paster.js:189 · js/core/co_que-ops.js:66
- `frac` ×2 → js/debug/knob-master/km_master.js:206 · js/debug/knob-master/km_page.js:123
- `frames` ×2 → js/debug/de_ops-ledger.js:105 · js/debug/export-config/ec_capture.js:95
- `frameSrc` ×2 → js/debug/de_slider-atlas.js:137 · js/debug/de_slider-atlas.js:177
- `gain` ×2 → js/core/governor/gv_gain.js:129 · js/debug/knob-master/km_master.js:199
- `gotoPage` ×2 → js/debug/router/dr_modes.js:110 · js/ui/maps/gui-editor/ge_shell.js:153
- `gridSize` ×2 → js/debug/de_panel-arrange.js:34 · js/heat/maps/dynamic/ma_burn-map.js:23
- `h` ×2 → js/core/co_color-palette.js:83 · js/ui/maps/gui-editor/ge_io.js:19
- `handlePointerDown` ×2 → js/debug/de_master-slider-renderer.js:165 · js/debug/panel/pn_pointer.js:6
- `handlePointerMove` ×2 → js/debug/de_master-slider-renderer.js:174 · js/debug/panel/pn_pointer.js:122
- `handlePointerUp` ×2 → js/debug/de_master-slider-renderer.js:183 · js/debug/panel/pn_pointer.js:188
- `HEAD` ×2 → js/debug/ai/bytes/by_map.js:40 · js/debug/ai/carry/cy_chunk.js:16
- `headTurn` ×2 → js/rendering/re_noise-mask.js:191 · js/rendering/re_partial.js:183
- `history` ×2 → js/debug/ai/ai_history.js:15 · js/ui/ui_update-feed.js:159
- `hit` ×2 → js/debug/knob-master/km_page.js:301 · js/ui/light_tuning_layer.js:123
- `HIT` ×2 → js/debug/panel-master/pm_hit.js:6 · js/debug/panel/pn_hit.js:8
- `intervalMs` ×2 → js/core/co_mem-probe.js:125 · js/core/render-pulse/rp_checkup.js:14
- `isAuto` ×2 → js/core/co_render-pulse.js:30 · js/debug/fps-piano/fp_screen.js:49
- `isDirty` ×2 → js/core/governors/go_governor-profiles.js:68 · js/rendering/re_pixel-verse.js:23
- `isHeld` ×2 → js/buttons/bu_button-registry.js:81 · js/input/in_keyboard.js:139
- `K` ×2 → js/ui/ui_update-feed.js:23 · js/ui/ui_update-pop.js:17
- `KEYS` ×2 → js/debug/de_trail-profiles.js:12 · js/input/in_virtual-keyboard.js:43
- `knobs` ×2 → js/core/co_prefs-store.js:214 · js/debug/work-wheel/ww_knobs.js:4
- `lastSample` ×2 → js/core/render-pulse/rp_adapt.js:36 · js/core/render-pulse/rp_auto-m1.js:68
- `ledgerText` ×2 → js/core/maps/map-rule/mr_maprule.js:66 · js/debug/de_bench-schedule.js:110
- `lerp` ×2 → js/core/co_math.js:7 · js/rendering/re_tween-renderer.js:4
- `LEVELS` ×2 → js/debug/ai/legend/lg_page.js:39 · js/ui/ui_update-feed.js:7
- `listeners` ×2 → js/debug/knob-master/km_pin.js:29 · js/debug/knob-master/km_select.js:50
- `live` ×2 → js/boot/bo_paster.js:184 · js/debug/de_status-badges.js:39
- `LONG_MS` ×2 → js/debug/knob-master/km_input.js:36 · js/ui/maps/gui-editor/ge_util.js:38
- `LS_OPEN` ×2 → js/debug/knob-master/km_page.js:97 · js/ui/maps/gui-editor/ge_drop.js:10
- `MAP` ×2 → js/input/maps/static/aims/am_map.js:14 · js/ui/maps/gui-mode/gm_map.js:13
- `markRendered` ×2 → js/core/co_render-pulse.js:188 · js/debug/panel/pn_refresh.js:16
- `mask` ×2 → js/core/co_render-pulse.js:157 · js/debug/ai/ai_mask.js:16
- `max` ×2 → js/core/governor/gv_class.js:54 · js/core/governor/gv_class.js:61
- `measure` ×2 → js/debug/ai/ai_measure.js:14 · js/debug/work-wheel/ww_measure.js:5
- `MIN_GAP` ×2 → js/debug/de_panel-arrange.js:6 · js/debug/de_panel-snap-guides.js:10
- `MIN_KEYS` ×2 → js/core/render-pulse/rp_auto-m1.js:9 · js/core/render-pulse/rp_red.js:5
- `MO` ×2 → js/rendering/re_sun-atlas.js:15 · js/rendering/sun/su_knobs.js:6
- `modeName` ×2 → js/boot/bo_paster.js:187 · js/debug/work-wheel/ww_knobs.js:33
- `modes` ×2 → js/debug/de_benchmark.js:389 · js/debug/router/dr_modes.js:12
- `names` ×2 → js/core/maps/map-rule/mr_maprule.js:117 · js/debug/de_map-overlays.js:18
- `NEUTRAL` ×2 → js/core/governor/gv_gain.js:43 · js/debug/knob-master/km_master.js:52
- `now` ×2 → js/debug/knob-master/km_input.js:42 · js/ui/ui_session-clock.js:10
- `on` ×2 → js/debug/de_ghost-view.js:13 · js/debug/de_graph-bake.js:150
- `onChange` ×2 → js/debug/knob-master/km_pin.js:94 · js/debug/knob-master/km_select.js:128
- `onPageChange` ×2 → js/debug/console-view/cv_sync.js:7 · js/debug/router/dr_modes.js:175
- `OPS` ×2 → js/debug/ai/ai_bytes.js:34 · js/debug/de_stats-editor.js:7
- `packs` ×2 → js/debug/de_graph-panel.js:55 · js/debug/stats-lab/sl_read.js:33
- `pageNumber` ×2 → js/debug/router/dr_faces.js:60 · js/debug/router/dr_modes.js:111
- `phase` ×2 → js/boot/bo_paster.js:186 · js/rendering/effects/ef_ash-overlay.js:60
- `PI2` ×2 → js/core/co_math.js:3 · js/rendering/re_sun-bake.js:7
- `pick` ×2 → js/rendering/re_noise-mask.js:228 · js/ui/maps/ma_panel-port.js:172
- `pin` ×2 → js/debug/panel/pn_state.js:17 · js/ui/maps/gui-editor/ge_pin.js:5
- `play` ×2 → js/core/future-cache/fc_play.js:7 · js/debug/de_graph-bake.js:111
- `POINTER` ×2 → js/debug/panel/pn_pointer.js:5 · js/input/maps/static/aims/am_pointer.js:5
- `prepare` ×2 → js/debug/fps-piano/fp_piano.js:25 · js/debug/work-wheel/ww_life.js:19
- `profile` ×2 → js/debug/ai/ai_profile.js:12 · js/input/in_aims.js:21
- `profiles` ×2 → js/core/governors/go_governor-profiles.js:95 · js/debug/de_trail-profiles.js:45
- `PSTRIDE` ×2 → js/core/future-cache/fc_util.js:39 · js/debug/de_ghost-view.js:8
- `rates` ×2 → js/debug/piano/pi_input.js:93 · js/debug/piano/pi_physics.js:91
- `READ` ×2 → js/core/ms-probe/ms_read.js:5 · js/debug/stats-lab/sl_read.js:8
- `rebuild` ×2 → js/debug/de_panel-snap-guides.js:33 · js/input/maps/static/aims/am_map.js:31
- `rects` ×2 → js/rendering/re_noise-mask.js:158 · js/rendering/re_partial.js:161
- `regionGrid` ×2 → js/debug/fps-piano/fp_stats.js:42 · js/rendering/re_partial.js:34
- `regions` ×2 → js/debug/ai/touch/tc_routes.js:79 · js/rendering/re_partial.js:94
- `remove` ×2 → js/debug/history/hi_todo.js:142 · js/tuning/tu_tuning-layer.js:29
- `RENDER` ×2 → js/debug/panel-master/pm_render.js:8 · js/entities/noon-titan/nt_render.js:6
- `REPORT` ×2 → js/debug/ai/curve/cv_report.js:7 · js/debug/export-config/ec_report.js:11
- `RESAMPLE_MS` ×2 → js/core/render-pulse/rp_adapt.js:6 · js/core/render-pulse/rp_auto-m1.js:7
- `resetLedger` ×2 → js/core/co_que-ops.js:35 · js/core/co_render-pulse.js:302
- `resolve` ×2 → js/debug/de_button-rebind.js:62 · js/ui/maps/gui-mode/gm_map.js:45
- `revert` ×2 → js/ui/maps/gui-editor/ge_layout.js:133 · js/ui/maps/gui-editor/ge_shell.js:99
- `sampleInto` ×2 → js/physics/maps/dynamic/gravity-field/gf_gather.js:9 · js/physics/maps/static/ma_sun-grav-map.js:87
- `scroll` ×2 → js/debug/knob-master/km_page.js:155 · js/debug/panel/pn_state.js:12
- `seconds` ×2 → js/core/co_scale.js:61 · js/debug/de_graph-bake.js:35
- `sections` ×2 → js/core/co_mem-probe.js:214 · js/debug/knob-master/km_master.js:195
- `setDpr` ×2 → js/debug/de_state.js:20 · js/rendering/re_accumulator.js:286
- `setMode` ×2 → js/rendering/re_accumulator.js:279 · js/ui/maps/ma_panel-port.js:77
- `setScale` ×2 → js/debug/console-view/cv_shell.js:94 · js/ui/maps/ma_panel-port.js:79
- `setTimeout` ×2 → js/config/cf_config-index.js:43 · js/config/cf_config-index.js:46
- `settle` ×2 → js/debug/de_ai-plan.js:107 · js/debug/de_panel-arrange.js:49
- `SETTLE` ×2 → js/debug/ai/grow/gr_search.js:9 · js/debug/history/hi_todo.js:25
- `sheet` ×2 → js/debug/de_stats-export.js:124 · js/debug/export-config/ec_deliver.js:70
- `shouldDraw` ×2 → js/core/co_render-pulse.js:159 · js/rendering/re_cull.js:70
- `shouldRender` ×2 → js/core/governor/gv_render.js:33 · js/debug/panel/pn_refresh.js:20
- `shows` ×2 → js/debug/maps/ma_graph-pages.js:48 · js/debug/maps/ma_panel-pages.js:37
- `signature` ×2 → js/debug/de_benchmark.js:116 · js/debug/fps-piano/fp_piano.js:35
- `skip` ×2 → js/debug/de_ai-plan.js:145 · js/physics/tick/pt_phase.js:28
- `slider` ×2 → js/debug/console-view/cv_slider.js:5 · js/main/mn_dom.js:9
- `SLIDER_H` ×2 → js/debug/controls/cn_metrics.js:9 · js/debug/fps-piano/fp_const.js:195
- `source` ×2 → js/core/co_mem-probe.js:145 · js/ui/virtual/vs_port.js:45
- `STEP` ×2 → js/debug/auto-tuner/at_step.js:8 · js/rendering/re_alpha-play.js:20
- `STORAGE_KEY` ×2 → js/debug/auto-tuner/at_consts.js:3 · js/debug/de_benchmark.js:15
- `stride` ×2 → js/core/render-pulse/rp_adapt.js:33 · js/debug/de_ghost-view.js:15
- `SUBJECTS` ×2 → js/core/que-ops/qo_config.js:23 · js/debug/de_benchmark.js:46
- `summaryValue` ×2 → js/debug/de_graph-panel.js:65 · js/debug/panel/pn_summary.js:6
- `TAB` ×2 → js/debug/ai/bytes/by_map.js:56 · js/debug/de_stats-export.js:7
- `TAP_MS` ×2 → js/input/in_keyboard.js:12 · js/input/maps/static/aims/am_state.js:13
- `text` ×2 → js/debug/de_stats-export.js:78 · js/debug/export-config/ec_report.js:104
- `THUMB_H` ×2 → js/debug/de_master-slider-renderer.js:7 · js/debug/panel-master/pm_metrics.js:6
- `TICK` ×2 → js/core/dormancy/dm_tick.js:7 · js/entities/noon-titan/nt_tick.js:6
- `TICK_MS` ×2 → js/debug/profile/pr_store.js:5 · js/input/in_keyboard.js:11
- `totalMB` ×2 → js/core/co_atlas-ledger.js:42 · js/core/co_mem-probe.js:215
- `trigger` ×2 → js/debug/export-config/ec_triggers.js:27 · js/debug/export-config/ec_triggers.js:28
- `triggerCapture` ×2 → js/debug/export-config/ec_triggers.js:9 · js/debug/export-config/ec_triggers.js:10
- `triggerDownload` ×2 → js/debug/export-config/ec_triggers.js:39 · js/debug/export-config/ec_triggers.js:40
- `triggerFull` ×2 → js/debug/export-config/ec_triggers.js:33 · js/debug/export-config/ec_triggers.js:34
- `triggerSheet` ×2 → js/debug/export-config/ec_triggers.js:19 · js/debug/export-config/ec_triggers.js:20
- `ua` ×2 → js/debug/de_stats-export.js:23 · js/debug/export-config/ec_report.js:69
- `undo` ×2 → js/core/governor/gv_overrides.js:30 · js/debug/router/dr_layout.js:56
- `UPDATE` ×2 → js/debug/selection-extras/se_update.js:8 · js/physics/maps/dynamic/gravity-field/gf_update.js:10
- `verdict` ×2 → js/debug/de_vsync-probe.js:228 · js/debug/work-wheel/ww_knobs.js:31
- `verify` ×2 → js/debug/history/hi_todo.js:71 · js/ui/virtual/vs_model.js:176
- `viewport` ×2 → js/debug/fps-piano/fp_state.js:56 · js/input/debug/down/dn_knobs.js:60
- `widgets` ×2 → js/ui/maps/gui-editor/ge_widgets.js:11 · js/ui/maps/gui-materializer/gm_widgets.js:14
- `WINDOWS` ×2 → js/core/render-pulse/rp_adapt.js:5 · js/core/render-pulse/rp_auto-m1.js:6
- `world` ×2 → js/debug/ai/ai_history.js:50 · js/debug/ai/ai_world.js:23

## 2. Symbol dictionary (A–Z)

Every top-level function/object/class/const and every method/accessor name → location(s).

- `_abs2` → js/core/maps/map-rule/mr_renter.js:255
- `_acc` → js/debug/measure/mx_run.js:25
- `_accent` → js/debug/de_ink.js:30
- `_active` → js/core/governor/gv_gain.js:55
- `_activeCombo` → js/input/in_keyboard.js:28
- `_activeIdx` → js/input/maps/static/ma_aims-profiles.js:71
- `_activePanels` → js/input/debug/id_state.js:89
- `_adapt` → js/core/co_post-buffer.js:201
- `_adaptCoolingState` → js/core/que-ops/qo_life.js:35
- `_adaptOn` → js/core/co_post-buffer.js:31
- `_add` → js/core/que-ops/qo_queue.js:25
- `_added` → js/ui/maps/ma_page-contexts.js:92
- `_advances` → js/core/co_anim-ops.js:9
- `_age` → js/debug/ai/ai_todo.js:15
- `_ageBoost` → js/core/que-ops/qo_cost.js:51
- `_ageOfRun` → js/rendering/re_noise-mask.js:175
- `_aim` → js/input/maps/static/aims/am_state.js:27
- `_aimChainDown` → js/input/input/ii_chain.js:22
- `_aimChainMove` → js/input/input/ii_chain.js:30
- `_aimChainUp` → js/input/input/ii_chain.js:38
- `_aimsCaptured` → js/input/input/ii_module.js:28
- `_aimsChargeTimer` → js/input/input/ii_module.js:24
- `_aimShim` → js/input/input/ii_chain.js:13
- `_aimsStatusText` → js/main/mn_aims-draw.js:122
- `_allRow` → js/ui/maps/gui-editor/ge_drop.js:69
- `_allSources` → js/input/droplist/dl_stats.js:45
- `_anchor` → js/core/co_anim-ops.js:33 · js/debug/ai/ai_power.js:9 · js/debug/work-wheel/ww_render.js:141
- `_anchors` → js/ui/ui_canvas-satellites.js:25
- `_animSlider` → js/debug/console-view/cv_slider.js:75
- `_animTest` → js/debug/ai/fidelity/fi_anim.js:10
- `_announce` → js/debug/maps/ma_console-pages.js:61 · js/debug/maps/ma_graph-pages.js:82 · js/debug/maps/ma_panel-pages.js:71
- `_anyNonZero` → js/core/maps/map-rule/mr_renter.js:194
- `_anySizeFits` → js/ui/maps/gui-editor/ge_fit.js:44
- `_applyBaseVisibility` → js/ui/maps/gui-materializer/gm_shell.js:62
- `_applyCellSize` → js/core/maps/ma_field-grid.js:34
- `_applyLayout` → js/debug/router/dr_layout.js:26
- `_applyMaster` → js/debug/console-view/cv_master.js:11
- `_applyPage` → js/debug/router/dr_modes.js:167
- `_applyPreferences` → js/debug/de_benchmark.js:182
- `_applyResolution` → js/core/maps/map-rule/mr_renter.js:35
- `_applyStride` → js/core/render-pulse/rp_adapt.js:22
- `_applyTransform` → js/debug/de_panel-trail.js:49
- `_applyViewZoom` → js/input/in_ui.js:112
- `_arm` → js/debug/ai/share/sh_tray.js:34
- `_armAfterPlan` → js/debug/ai/ai_share.js:71
- `_armReveal` → js/debug/router/dr_modes.js:148
- `_arrangeCategorized` → js/debug/de_tetris-fan.js:269
- `_arrangeGrid` → js/ui/maps/ma_panel-port.js:103
- `_arrangeSequential` → js/debug/de_tetris-fan.js:236
- `_arrangeSorted` → js/debug/de_tetris-fan.js:264
- `_asm` → js/core/co_dormancy.js:13 · js/core/co_future-cache.js:23 · js/core/co_ms-probe.js:16 · js/debug/ai/ai_curve.js:13 · js/debug/de_ai-console.js:54 · js/debug/de_auto-tuner.js:13 · js/debug/de_console-view.js:22 · js/debug/de_export-config.js:12 · js/debug/de_panel-master.js:11 · js/debug/de_router.js:25 · js/debug/de_selection-panel-extras.js:12 · js/debug/de_stats-lab.js:12 · js/debug/de_work-wheel.js:24 · js/entities/en_noon-titan.js:12 · js/input/in_debug.js:21 · js/input/maps/static/ma_aims.js:17 · js/physics/maps/dynamic/ma_gravity-field.js:16 · js/rendering/re_debug-renderer.js:20 · js/rendering/re_effects.js:13 · js/ui/maps/ma_gui-materializer.js:21 · js/ui/maps/ma_gui-menubar.js:17 · js/ui/maps/ma_html-gui-editor.js:29
- `_at` → js/core/co_mem-probe.js:108
- `_atlasState` → js/debug/ai/ai_gui.js:162
- `_autoBox` → js/debug/ai/ai_gui.js:138
- `_autoLadder` → js/debug/de_benchmark.js:83
- `_avgDir` → js/debug/de_panel-arrange.js:26
- `_avgMs` → js/boot/bo_paster.js:180
- `_axisSignHard` → js/input/maps/static/ma_aims-edge.js:22
- `_axisTrouble` → js/input/maps/static/ma_aims-edge.js:29
- `_bake` → js/rendering/re_sun-atlas.js:125 · js/rendering/re_sun-bake.js:49
- `_bakeAura` → js/rendering/effects/ef_body-glow-bake.js:80
- `_bakeBurn` → js/rendering/effects/ef_body-glow-bake.js:45
- `_bakeColour` → js/rendering/re_sun-atlas.js:91
- `_bakedLayout` → js/debug/de_tetris-fan.js:253
- `_bakeFill` → js/rendering/effects/ef_body-glow-bake.js:116
- `_bakeFrame` → js/debug/work-wheel/ww_measure.js:6 · js/rendering/effects/ef_nova.js:168
- `_bakeHorizontal` → js/debug/de_slider-atlas.js:56
- `_bakeOne` → js/debug/de_graph-bake.js:94
- `_bakePx` → js/rendering/re_sun-bake.js:10
- `_bakeRotary` → js/debug/de_slider-atlas.js:143
- `_bakeVertical` → js/debug/de_slider-atlas.js:101
- `_bandsRaw` → js/debug/ai/ai_world.js:302
- `_barData` → js/debug/de_stat-charts.js:118
- `_baseCellStyle` → js/ui/maps/gui-editor/ge_render.js:49
- `_baseDpr` → js/debug/de_slider-atlas.js:28
- `_bbEmpty` → js/core/maps/map-rule/mr_renter.js:55
- `_bbRect` → js/core/maps/map-rule/mr_renter.js:67
- `_bbReset` → js/core/maps/map-rule/mr_renter.js:57
- `_bbTouch` → js/core/maps/map-rule/mr_renter.js:59
- `_beat` → js/ui/ui_session-clock.js:45
- `_beatAt` → js/core/co_render-pulse.js:97
- `_beats` → js/core/render-pulse/rp_adapt.js:13
- `_beginGhostCapture` → js/core/que-ops/qo_queue.js:60
- `_beginWeird` → js/debug/auto-tuner/at_weird.js:49
- `_bestNoise` → js/debug/ai/ai_util.js:29
- `_bg` → js/rendering/re_accumulator.js:75
- `_bgRgbFor` → js/rendering/re_accumulator.js:106
- `_bindDOMEvents` → js/input/in_ui.js:24
- `_bindGlobalEvents` → js/input/input/ii_module.js:80
- `_bindings` → js/debug/de_button-rebind.js:34
- `_birth` → js/boot/bo_paster.js:130
- `_blank` → js/debug/de_bench-schedule.js:16 · js/debug/profile/pr_store.js:7
- `_blit` → js/debug/work-wheel/ww_render.js:124
- `_blob` → js/debug/de_tetris-fan.js:55
- `_board` → js/debug/fps-piano/fp_port.js:162
- `_body` → js/debug/measure/mx_pages.js:91
- `_bounds` → js/debug/de_stat-charts.js:8
- `_boundsOf` → js/input/in_selection-tool.js:161
- `_box` → js/ui/maps/ma_panel-port.js:90
- `_br` → js/input/in_key-health.js:31
- `_bucketRec` → js/debug/de_ops-ledger.js:13
- `_budgetKB` → js/rendering/re_sun-atlas.js:29
- `_budgetMs` → js/core/co_post-buffer.js:40
- `_bufCount` → js/rendering/re_accumulator.js:32
- `_build` → js/debug/ai/ai_shell.js:42 · js/debug/ai/legend/lg_view.js:54
- `_buildCard` → js/debug/work-wheel/ww_card.js:27
- `_buildMaps` → js/rendering/re_tween-renderer.js:9
- `_buildPreferences` → js/debug/de_benchmark.js:193
- `_buildRow` → js/physics/maps/static/ma_sun-grav-map.js:39
- `_buildRows` → js/debug/console-view/cv_rows.js:10
- `_buildRuns` → js/rendering/re_noise-mask.js:128
- `_buildSlice` → js/physics/maps/dynamic/gravity-field/gf_deposit.js:41
- `_built` → js/debug/knob-master/km_catalog.js:37
- `_bulbDist` → js/input/input/ii_module.js:39
- `_bulbFlashUntil` → js/input/input/ii_module.js:37
- `_bulbState` → js/input/input/ii_module.js:35
- `_bulbX` → js/input/input/ii_module.js:36
- `_bump` → js/debug/auto-tuner/at_step.js:9
- `_burnLevel` → js/rendering/effects/ef_body-glow-bake.js:41
- `_button` → js/debug/de_button-rebind.js:218
- `_buttonWidget` → js/ui/maps/gui-materializer/gm_widgets.js:15
- `_bytesLedger` → js/debug/ai/ai_bytes.js:50
- `_bytesMark` → js/debug/ai/ai_bytes.js:56
- `_bytesRead` → js/debug/ai/ai_bytes.js:129
- `_cache` → js/debug/de_ink.js:31
- `_calc` → js/core/ms-probe/ms_entry.js:23
- `_call` → js/input/in_keyboard.js:44
- `_candidateFor` → js/debug/auto-tuner/at_trial.js:19
- `_canSet` → js/core/co_prefs-store.js:37
- `_canvas` → js/input/in_aims.js:10 · js/rendering/effects/ef_body-glow-bake.js:21 · js/rendering/re_sun-atlas.js:35 · js/rendering/re_sun-bake.js:19
- `_captureBaseline` → js/debug/console-view/cv_slider.js:132
- `_capturing` → js/debug/ai/touch/tc_routes.js:33
- `_card` → js/debug/de_status-badges.js:6
- `_carryLanding` → js/debug/ai/carry/cy_import.js:8
- `_carryPanel` → js/debug/ai/carry/cy_panel.js:7
- `_carryPost` → js/debug/ai/carry/cy_post.js:59
- `_caseKey` → js/input/in_keyboard.js:38
- `_catalog` → js/ui/maps/ma_knob-list.js:8
- `_ceiling` → js/core/render-pulse/rp_auto-m1.js:31
- `_ceilingMB` → js/core/co_atlas-ledger.js:18
- `_cell` → js/debug/knob-master/km_strip.js:110
- `_cellAt` → js/ui/maps/gui-editor/ge_grid.js:91
- `_cellKey` → js/ui/maps/gui-editor/ge_util.js:55
- `_cellPool` → js/physics/ph_collisions.js:22
- `_cellPoolSize` → js/physics/ph_collisions.js:23
- `_cellPx` → js/ui/maps/gui-editor/ge_grid.js:86
- `_cfg` → js/ui/virtual/vs_port.js:29
- `_check` → js/debug/de_ai-plan.js:173
- `_chrome` → js/debug/de_button-rebind.js:208
- `_churn` → js/core/render-pulse/rp_red.js:22
- `_clamp` → js/ui/ui_selection-focus.js:14
- `_clampHz` → js/core/render-pulse/rp_checkup.js:7
- `_clampScale` → js/debug/de_slider-atlas.js:17
- `_clampToRange` → js/core/governor/gv_class.js:100
- `_clean` → js/core/render-pulse/rp_auto-m1.js:24
- `_cleanInto` → js/ui/maps/gui-editor/ge_layout.js:193
- `_cleanRun` → js/core/render-pulse/rp_red.js:18
- `_cleanSlate` → js/ui/ui_warmup-flow.js:52
- `_cleanZoneSprite` → js/rendering/re_accumulator.js:88
- `_clearBodies` → js/debug/de_benchmark.js:227
- `_clearCapture` → js/input/in_selection-tool.js:53
- `_clearRunning` → js/debug/selection-extras/se_state.js:26
- `_clearSticky` → js/input/in_virtual-keyboard.js:195
- `_clip` → js/debug/knob-master/km_desc.js:28
- `_clipApply` → js/debug/ai/ai_clip.js:97
- `_clipAssist` → js/debug/ai/ai_clip.js:74
- `_clipAuto` → js/debug/ai/ai_clip.js:51
- `_clipCaps` → js/debug/ai/ai_clip.js:35
- `_clipReport` → js/debug/ai/ai_clip.js:141
- `_clipSet` → js/debug/ai/ai_clip.js:130
- `_closeDrop` → js/ui/maps/gui-editor/ge_drop.js:283
- `_closeSatManual` → js/ui/maps/gui-editor/ge_sats.js:193
- `_closeSats` → js/ui/maps/gui-editor/ge_sats.js:166
- `_COAST_MAX` → js/main/mn_step.js:17
- `_collUpkeep` → js/physics/maps/dynamic/gravity-field/gf_update.js:67
- `_combine` → js/debug/stats-lab/sl_util.js:48
- `_commit` → js/core/ms-probe/ms_entry.js:42
- `_commitSlider` → js/debug/console-view/cv_slider.js:92
- `_consoleMode` → js/debug/console-view/cv_shell.js:14 · js/debug/router/dr_shell.js:78 · js/debug/router/dr_shell.js:79 · js/ui/ui_update-feed.js:56
- `_copy` → js/debug/ai/ai_say.js:84
- `_costKey` → js/core/que-ops/qo_cost.js:12
- `_costMs` → js/core/co_mem-probe.js:109
- `_count` → js/debug/de_status-badges.js:34
- `_counters` → js/debug/de_ops-ledger.js:8
- `_cPairsTested` → js/physics/ph_collisions.js:31
- `_cr` → js/physics/maps/dynamic/gravity-field/gf_state.js:24
- `_cssVars` → js/ui/ui_canvas-satellites.js:17
- `_curveAgg` → js/debug/ai/curve/cv_report.js:8
- `_curveReport` → js/debug/ai/curve/cv_report.js:21
- `_cut` → js/core/render-pulse/rp_red.js:21 · js/debug/de_benchmark.js:110 · js/debug/measure/mx_bake.js:18
- `_cycleDim` → js/ui/maps/gui-editor/ge_fit.js:83
- `_cycleRate` → js/ui/maps/gui-editor/ge_fit.js:72
- `_cycleSize` → js/ui/maps/gui-editor/ge_fit.js:50
- `_data` → js/debug/de_memos.js:7
- `_dbgDial` → js/input/droplist/dl_debug.js:17
- `_dbgPending` → js/input/droplist/dl_debug.js:16
- `_debris` → js/rendering/effects/ef_nova.js:65
- `_debugOn` → js/debug/de_draw-call-counter.js:4 · js/debug/de_physics-counter.js:4
- `_decalGeometry` → js/rendering/effects/ef_ash-overlay.js:67
- `_decay` → js/rendering/re_accumulator.js:36
- `_defaultLayout` → js/ui/maps/gui-editor/ge_layout.js:55
- `_defaultPalette` → js/debug/controls/cn_color.js:99
- `_deposit` → js/physics/maps/dynamic/gravity-field/gf_deposit.js:8
- `_desc` → js/debug/knob-master/km_page.js:101
- `_descDraw` → js/debug/knob-master/km_desc.js:45
- `_descFor` → js/ui/maps/gui-mode/gm_map.js:191
- `_devMult` → js/rendering/re_sun-atlas.js:33
- `_dimHasAlternative` → js/ui/maps/gui-editor/ge_fit.js:61
- `_dims` → js/debug/de_ops-ledger.js:7
- `_dirty` → js/input/maps/static/aims/am_map.js:9
- `_discard` → js/core/que-ops/qo_queue.js:20
- `_distToRect` → js/input/maps/static/ma_aims-cast.js:33
- `_distToRelevantEdge` → js/input/maps/static/ma_aims-edge.js:13
- `_dockShrunk` → js/debug/router/dr_dock.js:13
- `_down` → js/debug/knob-master/km_input.js:38
- `_downRef` → js/input/in_keyboard.js:22
- `_downSat` → js/ui/ui_canvas-satellites.js:124
- `_dpr` → js/debug/knob-master/km_page.js:87
- `_dprKnob` → js/debug/de_slider-atlas.js:33
- `_dprSlider` → js/debug/de_slider-atlas.js:32
- `_drag` → js/ui/light_tuning_layer.js:45
- `_draw` → js/debug/de_ghost-view.js:28 · js/ui/ui_update-pop.js:145
- `_draw_flares` → js/rendering/sun/su_ring-frames.js:6
- `_draw_godRays` → js/rendering/sun/su_ring-frames.js:27
- `_draw_rays` → js/rendering/sun/su_ring-frames.js:43
- `_drawAimCursor` → js/main/mn_aims-draw.js:8
- `_drawAimsBulb` → js/main/mn_aims-draw.js:52
- `_drawAimsStatus` → js/main/mn_aims-draw.js:131
- `_drawAllInner` → js/debug/router/dr_draw.js:32
- `_drawButton` → js/debug/selection-extras/se_draw.js:122
- `_drawCard` → js/debug/work-wheel/ww_card.js:68
- `_drawChrome` → js/rendering/debug-renderer/dg_shell.js:178
- `_drawControls` → js/debug/selection-extras/se_draw.js:135
- `_drawData` → js/rendering/debug-renderer/dg_data.js:12
- `_drawKnobSurface` → js/debug/router/dr_draw.js:170
- `_drawMixKnob` → js/debug/panel-master/pm_metrics.js:27
- `_drawPinnedTitleLine` → js/rendering/debug-renderer/dg_shell.js:147
- `_drawRenter` → js/debug/de_map-overlays.js:63
- `_drawStatsSurface` → js/debug/router/dr_draw.js:187
- `_drawUserStats` → js/debug/router/dr_draw.js:243
- `_dropped` → js/debug/knob-master/km_pin.js:28
- `_easeOut` → js/rendering/effects/ef_nova.js:23
- `_edit` → js/input/in_virtual-keyboard.js:197
- `_eject` → js/debug/de_panel-arrange.js:80
- `_el` → js/debug/de_stats-editor.js:30
- `_eligibleRotationKeys` → js/debug/de_benchmark.js:283
- `_EMA` → js/core/co_post-buffer.js:23 · js/core/que-ops/qo_cost.js:7
- `_empty` → js/debug/de_stat-charts.js:125
- `_enabled` → js/core/render-pulse/rp_adapt.js:9 · js/core/render-pulse/rp_auto-m1.js:14 · js/core/render-pulse/rp_red.js:11 · js/input/in_aims.js:14 · js/input/in_keyboard.js:20
- `_endGhostCapture` → js/core/que-ops/qo_queue.js:61
- `_engine` → js/debug/stats-lab/sl_util.js:8
- `_ensure` → js/core/maps/map-rule/mr_body-fields.js:17 · js/debug/de_panel-trail.js:38 · js/rendering/re_partial.js:83 · js/ui/ui_update-feed.js:71
- `_ensureAtlas` → js/rendering/effects/ef_nova.js:103
- `_ensureCanvas` → js/debug/de_panel-info.js:62
- `_ensureDesc` → js/debug/de_panel-info.js:31
- `_ensureHost` → js/ui/ui_update-pop.js:230
- `_ensureLayer` → js/input/maps/static/aims/am_state.js:84
- `_ensurePermanent` → js/ui/maps/gui-editor/ge_layout.js:235
- `_enterPhase` → js/debug/auto-tuner/at_step.js:35
- `_entries` → js/core/co_anim-ops.js:7 · js/input/droplist/dl_core.js:6
- `_entryBytes` → js/core/future-cache/fc_state.js:51
- `_eval` → js/core/governor/gv_screen.js:75
- `_even` → js/core/render-pulse/rp_red.js:17
- `_export` → js/ui/maps/gui-editor/ge_io.js:7
- `_extraId` → js/ui/maps/ma_page-contexts.js:244
- `_f` → js/core/co_state-cache.js:15 · js/debug/ai/ai_history.js:13 · js/debug/ai/ai_util.js:109 · js/debug/ai/history/hs_panel.js:21 · js/debug/measure/mx_bake.js:10
- `_factor` → js/core/governor/gv_gain.js:54
- `_fallbackCopy` → js/debug/export-config/ec_deliver.js:22
- `_fallbackToBase` → js/debug/de_benchmark.js:177
- `_familyCount` → js/ui/maps/gui-editor/ge_layout.js:231
- `_farFx` → js/physics/tick/pt_gravity.js:14
- `_farFy` → js/physics/tick/pt_gravity.js:15
- `_farNear` → js/physics/tick/pt_gravity.js:13
- `_ffOut` → js/physics/ph_tick.js:31
- `_ffScr` → js/core/maps/map-rule/mr_force-field.js:7
- `_fidRaw` → js/debug/ai/ai_fidelity.js:119
- `_fidRegister` → js/debug/ai/ai_fidelity.js:41
- `_fidRow` → js/debug/ai/ai_fidelity.js:114
- `_fidTest` → js/debug/ai/ai_fidelity.js:128
- `_field` → js/input/in_virtual-keyboard.js:147
- `_fill` → js/ui/maps/menubar/mb_fill.js:5
- `_fillColor` → js/debug/panel-master/pm_metrics.js:20
- `_fillDesc` → js/debug/console-view/cv_rows.js:137
- `_fillHotkeys` → js/ui/maps/menubar/mb_hotkeys.js:5
- `_fire` → js/entities/noon-titan/nt_tick.js:125
- `_fitBudgetMs` → js/core/que-ops/qo_cost.js:37
- `_fitOn` → js/core/que-ops/qo_cost.js:42
- `_fits` → js/ui/maps/gui-editor/ge_fit.js:6
- `_fitsOn` → js/ui/maps/gui-editor/ge_fit.js:96
- `_fitStr` → js/rendering/debug-renderer/dg_util.js:3
- `_fixViewCoords` → js/core/co_prefs-store.js:140
- `_flip` → js/ui/maps/gui-editor/ge_shell.js:162
- `_flipToggle` → js/debug/console-view/cv_rows.js:175
- `_floorCheck` → js/debug/ai/curve/cv_floor.js:31
- `_flowAsk` → js/debug/ai/ai_flow.js:147
- `_flowRoute` → js/debug/ai/ai_flow.js:33
- `_flowWhy` → js/debug/ai/ai_flow.js:70
- `_flowWidget` → js/ui/maps/gui-materializer/gm_widgets.js:271
- `_fluid` → js/debug/panel-master/pm_layout.js:38
- `_flushFutures` → js/debug/auto-tuner/at_state.js:71
- `_fmt` → js/debug/console-view/cv_rows.js:187
- `_frame` → js/core/que-ops/qo_queue.js:9 · js/ui/maps/gui-materializer/gm_tick.js:133
- `_frameApply` → js/debug/ai/ai_frame.js:28
- `_frameAudit` → js/ui/maps/gui-materializer/gm_tick.js:150
- `_frameInit` → js/debug/ai/ai_frame.js:49
- `_frameLoad` → js/debug/ai/ai_frame.js:15
- `_frames` → js/debug/de_ops-ledger.js:11
- `_frameSave` → js/debug/ai/ai_frame.js:23
- `_framesFor` → js/rendering/re_sun-atlas.js:46
- `_freeId` → js/ui/maps/ma_page-contexts.js:237
- `_gain` → js/core/governor/gv_gain.js:53
- `_gates` → js/core/co_gate.js:4
- `_gestureMode` → js/input/input/ii_module.js:27
- `_gestureName` → js/debug/de_button-rebind.js:57
- `_get` → js/core/ms-probe/ms_entry.js:51
- `_getActiveProfileIdx` → js/debug/panel/pn_summary.js:54
- `_getDataForPanel` → js/debug/router/dr_data.js:23
- `_getLabel` → js/debug/controls/cn_dropdown.js:101
- `_getOrCreateNumericId` → js/input/maps/static/aims/am_state.js:76
- `_getSunCache` → js/rendering/re_sun.js:38
- `_getValue` → js/debug/controls/cn_dropdown.js:107
- `_gfOut` → js/physics/tick/pt_gravity.js:8
- `_ghostCapture` → js/core/que-ops/qo_queue.js:6
- `_ghostFarOn` → js/physics/tick/pt_gravity.js:12
- `_glide` → js/debug/de_panel-arrange.js:112
- `_glowBytes` → js/rendering/effects/ef_body-glow-bake.js:20
- `_gNearChecks` → js/physics/tick/pt_gravity.js:20
- `_govBase` → js/core/governor/gv_dynamic-max.js:8
- `_govs` → js/ui/maps/ma_knob-list.js:10
- `_graphicsBytes` → js/core/co_mem-probe.js:33
- `_grid` → js/physics/ph_collisions.js:21
- `_gridOk` → js/debug/ai/ai_gui.js:133
- `_gridState` → js/debug/ai/ai_gui.js:143
- `_groups` → js/core/governor/gv_gain.js:52
- `_growFloor` → js/debug/ai/grow/gr_search.js:61
- `_growIdleEnter` → js/debug/ai/ai_grow.js:124
- `_growIdleExit` → js/debug/ai/ai_grow.js:130
- `_growLeg` → js/debug/ai/grow/gr_search.js:34
- `_growProbe` → js/debug/ai/grow/gr_search.js:77
- `_growQuality` → js/debug/ai/grow/gr_search.js:19
- `_growReport` → js/debug/ai/ai_grow.js:139
- `_growSearch` → js/debug/ai/grow/gr_search.js:116
- `_growTick` → js/debug/ai/ai_grow.js:21
- `_growWipe` → js/debug/ai/ai_grow.js:39
- `_gSunMap` → js/physics/tick/pt_gravity.js:18
- `_guiEditMode` → js/debug/console-view/cv_shell.js:18 · js/debug/router/dr_shell.js:84 · js/debug/router/dr_shell.js:85
- `_handlePanPadMove` → js/input/in_ui.js:217
- `_handlePanPadMoveRaw` → js/input/in_ui.js:243
- `_handlePanPadUp` → js/input/in_ui.js:230
- `_handlers` → js/debug/knob-master/km_input.js:40
- `_handleWheel` → js/input/debug/id_state.js:95
- `_HARD_STEP_CAP` → js/main/mn_step.js:14
- `_header` → js/debug/fps-piano/fp_port.js:172 · js/debug/knob-master/km_strip.js:26 · js/debug/measure/mx_pages.js:54
- `_headerNow` → js/debug/ai/ai_say.js:40
- `_heapBytes` → js/core/co_mem-probe.js:102
- `_helloArchive` → js/debug/ai/ai_hello.js:38
- `_helloKnobsOnly` → js/debug/ai/ai_hello.js:190
- `_helloManualNow` → js/debug/ai/ai_hello.js:24
- `_helloReset` → js/debug/ai/ai_hello.js:57
- `_helloVerifyClean` → js/debug/ai/ai_hello.js:65
- `_hiClear` → js/debug/ai/ai_history.js:240
- `_hideBulb` → js/input/input/ii_module.js:48
- `_hideInfo` → js/ui/maps/gui-mode/gm_map.js:231
- `_hidePanels` → js/debug/router/dr_modes.js:122
- `_hiExport` → js/debug/ai/ai_history.js:197
- `_hiList` → js/debug/ai/ai_history.js:103
- `_hiMetrics` → js/debug/ai/ai_history.js:32
- `_hiPanel` → js/debug/ai/ai_history.js:322
- `_hiRecord` → js/debug/ai/ai_history.js:44
- `_hiRow` → js/debug/ai/ai_history.js:91
- `_hist` → js/debug/stats-lab/sl_util.js:12
- `_hiStats` → js/debug/ai/ai_history.js:154
- `_historyTap` → js/debug/ai/history/hs_panel.js:37
- `_hiTemplate` → js/debug/ai/ai_history.js:125
- `_hitLines` → js/debug/de_panel-snap-guides.js:73
- `_hiTodo` → js/debug/ai/ai_history.js:265
- `_hits` → js/debug/de_panel-trail.js:81
- `_hitTest` → js/ui/ui_canvas-satellites.js:143
- `_hm` → js/input/in_key-health.js:32
- `_hosts` → js/debug/flow/fl_port.js:41 · js/debug/fps-piano/fp_port.js:51 · js/ui/virtual/vs_port.js:28
- `_hsFill` → js/debug/ai/history/hs_panel.js:105
- `_hsRow` → js/debug/ai/history/hs_panel.js:162
- `_hsSheet` → js/debug/ai/history/hs_panel.js:39
- `_hz` → js/core/render-pulse/rp_checkup.js:4
- `_hzOf` → js/core/co_anim-ops.js:26
- `_idc` → js/rendering/effects/ef_nova.js:12
- `_idCounter` → js/input/maps/static/aims/am_state.js:22 · js/physics/ph_creation.js:35
- `_idIndex` → js/input/maps/static/aims/am_state.js:23
- `_idLookup` → js/input/maps/static/aims/am_state.js:24
- `_idOf` → js/core/co_state-cache.js:21
- `_import` → js/ui/maps/gui-editor/ge_io.js:34
- `_in` → js/debug/work-wheel/ww_life.js:122
- `_InDebug` → js/input/in_aims.js:13
- `_infoIntercept` → js/ui/maps/gui-mode/gm_map.js:196
- `_init` → js/core/que-ops/qo_life.js:65
- `_injectCss` → js/ui/maps/menubar/mb_mount.js:43
- `_injectStyle` → js/debug/de_memos.js:45
- `_InputState` → js/input/in_aims.js:11
- `_install` → js/debug/work-wheel/ww_life.js:59
- `_integrityOk` → js/core/co_prefs-store.js:92
- `_interval` → js/debug/flow/fl_port.js:39
- `_intoField` → js/input/in_virtual-keyboard.js:220
- `_InUI` → js/input/in_aims.js:12
- `_isManual` → js/debug/console-view/cv_rows.js:183
- `_isPinned` → js/ui/maps/gui-editor/ge_pin.js:6
- `_isWritableOverride` → js/core/co_prefs-store.js:46
- `_items` → js/input/maps/static/aims/am_state.js:19
- `_iterate` → js/debug/ai/ai_ops.js:118
- `_k` → js/rendering/sun/su_knobs.js:7
- `_kb` → js/debug/ai/ai_share.js:29 · js/debug/ai/share/sh_tray.js:26 · js/input/in_key-health.js:30
- `_keyHandler` → js/debug/de_knob-master.js:31
- `_keyMap` → js/core/que-ops/qo_queue.js:12
- `_keyOf` → js/rendering/re_sun-atlas.js:84 · js/rendering/re_sun-bake.js:34
- `_keyWidget` → js/ui/maps/gui-materializer/gm_widgets.js:84
- `_KINDS` → js/core/co_post-buffer.js:21
- `_knob` → js/debug/knob-master/km_strip.js:88
- `_knobAngle` → js/debug/panel-master/pm_metrics.js:15
- `_knobScale` → js/debug/de_slider-atlas.js:24
- `_knobsMode` → js/debug/router/dr_shell.js:87
- `_knobTap` → js/ui/maps/gui-editor/ge_knobtick.js:62
- `_knobWidget` → js/ui/maps/gui-materializer/gm_widgets.js:129
- `_kv` → js/debug/ai/ai_measure.js:9
- `_label` → js/debug/de_button-rebind.js:56
- `_lane` → js/core/que-ops/qo_lane.js:32
- `_laneAdmits` → js/core/que-ops/qo_lane.js:26
- `_laneInfo` → js/core/que-ops/qo_lane.js:37
- `_laneReset` → js/core/que-ops/qo_lane.js:50
- `_last` → js/core/co_mem-probe.js:107 · js/core/render-pulse/rp_adapt.js:17 · js/core/render-pulse/rp_auto-m1.js:26 · js/core/render-pulse/rp_checkup.js:5 · js/debug/de_ops-ledger.js:10
- `_lastAt` → js/debug/flow/fl_port.js:43 · js/ui/virtual/vs_port.js:34
- `_lastKey` → js/debug/knob-master/km_select.js:43
- `_lastMove` → js/core/render-pulse/rp_red.js:23
- `_lastN` → js/core/co_anim-ops.js:11
- `_lastPaint` → js/core/render-pulse/rp_adapt.js:14 · js/core/render-pulse/rp_auto-m1.js:23 · js/core/render-pulse/rp_red.js:12
- `_lastRow` → js/input/droplist/dl_stats.js:42
- `_lastRun` → js/debug/ai/ai_touch.js:23
- `_lastTapMs` → js/debug/knob-master/km_select.js:44
- `_layers` → js/input/maps/static/aims/am_state.js:20
- `_layout` → js/debug/console-view/cv_shell.js:100 · js/ui/ui_canvas-satellites.js:51
- `_layoutKey` → js/ui/ui_canvas-satellites.js:50
- `_learnAll` → js/debug/ai/ai_learn.js:100
- `_learnIndex` → js/debug/ai/ai_learn.js:59
- `_learnSetVoice` → js/debug/ai/ai_learn.js:21
- `_learnVerb` → js/debug/ai/ai_learn.js:77
- `_learnVoice` → js/debug/ai/ai_learn.js:16
- `_ledger` → js/core/que-ops/qo_cost.js:6 · js/debug/de_ops-ledger.js:9
- `_leftPad` → js/ui/maps/gui-editor/ge_grid.js:77
- `_livePool` → js/debug/auto-tuner/at_state.js:67
- `_liveStrip` → js/debug/de_benchmark.js:112
- `_load` → js/debug/de_button-rebind.js:36 · js/debug/de_check-list.js:16 · js/debug/de_memos.js:12 · js/ui/maps/gui-editor/ge_shell.js:170
- `_loadAdded` → js/ui/maps/ma_page-contexts.js:94
- `_loadDebugPos` → js/ui/maps/gui-editor/ge_debugpos.js:8
- `_loaded` → js/ui/maps/ma_knob-list.js:11
- `_loading` → js/ui/maps/ma_knob-list.js:12
- `_loadOpen` → js/ui/maps/gui-editor/ge_drop.js:25
- `_M` → js/debug/de_knob-manual.js:9
- `_maintainQueueSize` → js/core/que-ops/qo_life.js:50
- `_make` → js/rendering/re_accumulator.js:13
- `_makeCanvas` → js/debug/de_graph-bake.js:11
- `_makeEmptyCell` → js/ui/maps/gui-editor/ge_render.js:56
- `_makeEntry` → js/core/ms-probe/ms_entry.js:6
- `_makeInfoButton` → js/ui/maps/gui-mode/gm_map.js:132
- `_makeInfoPanel` → js/ui/maps/gui-mode/gm_map.js:174
- `_makeKnobWidget` → js/ui/maps/gui-editor/ge_widgets.js:155
- `_makePortWidget` → js/ui/maps/gui-editor/ge_widgets.js:12
- `_makeViewWidget` → js/ui/maps/gui-editor/ge_widgets.js:90
- `_makeWheelWidget` → js/ui/maps/gui-editor/ge_widgets.js:105
- `_makeWidget` → js/ui/maps/gui-editor/ge_widgets.js:41
- `_MAP` → js/debug/de_knob-info.js:3
- `_map` → js/input/maps/static/aims/am_map.js:6
- `_mapBuild` → js/debug/ai/bytes/by_map.js:61
- `_mapCmd` → js/debug/ai/bytes/by_map.js:106
- `_mapH` → js/input/maps/static/aims/am_map.js:8
- `_mapW` → js/input/maps/static/aims/am_map.js:7
- `_mark` → js/physics/tick/pt_phase.js:9
- `_markHeld` → js/ui/maps/ma_panel-port.js:64
- `_marqueeClear` → js/input/debug/id_down.js:57
- `_maskRead` → js/debug/ai/ai_mask.js:61
- `_masterStepBy` → js/debug/console-view/cv_master.js:5
- `_match` → js/debug/profile/pr_prefs.js:34
- `_materialize` → js/core/future-cache/fc_pack.js:48
- `_maxDefers` → js/core/co_post-buffer.js:33 · js/core/que-ops/qo_cost.js:52
- `_measure` → js/debug/ai/ai_stats.js:49 · js/debug/de_benchmark.js:271 · js/debug/work-wheel/ww_measure.js:52 · js/ui/maps/gui-editor/ge_grid.js:27
- `_method` → js/debug/ai/ai_mask.js:10
- `_metrics` → js/debug/knob-master/km_page.js:197
- `_migrateCols` → js/ui/maps/gui-editor/ge_grid.js:53
- `_migrateToOrientedBooks` → js/ui/maps/gui-editor/ge_util.js:23
- `_mins` → js/debug/ai/history/hs_panel.js:22
- `_mixChannels` → js/debug/panel/pn_mixer.js:8
- `_mixerLayout` → js/debug/panel-master/pm_layout.js:8
- `_mk` → js/input/in_virtual-keyboard.js:135
- `_mkCanvas` → js/debug/de_slider-atlas.js:35
- `_mkFrame` → js/physics/maps/dynamic/gravity-field/gf_consts.js:9
- `_mode` → js/core/co_anim-ops.js:28
- `_model` → js/ui/maps/menubar/mb_model.js:5
- `_modeWas` → js/core/co_anim-ops.js:12
- `_moreSheet` → js/debug/ai/ai_templates.js:128
- `_moreTap` → js/debug/ai/ai_templates.js:213
- `_mount` → js/debug/de_check-list.js:76
- `_move` → js/ui/maps/gui-editor/ge_fit.js:18
- `_ms` → js/physics/tick/pt_phase.js:7
- `_msOnly` → js/core/que-ops/qo_cost.js:45
- `_mulberry` → js/rendering/effects/ef_nova.js:16
- `_mutate` → js/debug/auto-tuner/at_weird.js:8
- `_n` → js/debug/ai/ai_util.js:107
- `_nearestLivePlanet` → js/entities/noon-titan/nt_tick.js:112
- `_next` → js/boot/bo_paster.js:126 · js/ui/ui_update-pop.js:264
- `_nextId` → js/core/co_event-schedule.js:5
- `_nid` → js/rendering/effects/ef_nova.js:13
- `_nominalHz` → js/core/co_anim-ops.js:21
- `_nominalWas` → js/core/co_anim-ops.js:13
- `_norm` → js/input/in_keyboard.js:26
- `_now` → js/core/co_post-buffer.js:295 · js/main/mn_veil.js:97
- `_num` → js/core/co_anim-ops.js:15 · js/debug/export-config/ec_num.js:4
- `_OBSTACLE_IDS` → js/ui/ui_canvas-satellites.js:35
- `_obstacles` → js/ui/ui_canvas-satellites.js:38
- `_offAt` → js/core/render-pulse/rp_red.js:14
- `_okPlan` → js/debug/ai/ai_share.js:17
- `_oldestOwned` → js/core/render-pulse/rp_red.js:45
- `_on` → js/core/co_post-buffer.js:29 · js/debug/knob-master/km_probe.js:62 · js/physics/tick/pt_phase.js:8
- `_onDown` → js/input/in_keyboard.js:71
- `_one` → js/debug/fps-piano/fp_port.js:118
- `_oneLine` → js/ui/ui_update-feed.js:31 · js/ui/ui_update-pop.js:328
- `_onManualChange` → js/debug/panel/pn_state.js:39
- `_onUp` → js/input/in_keyboard.js:89
- `_open` → js/debug/de_knob-master.js:30 · js/debug/knob-master/km_page.js:102
- `_openBind` → js/ui/maps/menubar/mb_bind.js:5
- `_openDrop` → js/ui/maps/gui-editor/ge_drop.js:87
- `_openFree` → js/ui/maps/ma_page-contexts.js:291
- `_openResizeBlobs` → js/input/debug/id_down.js:61
- `_openSats` → js/ui/maps/gui-editor/ge_sats.js:14
- `_openSizing` → js/debug/de_tetris-fan.js:195
- `_openSort` → js/debug/de_tetris-fan.js:174
- `_order` → js/debug/knob-master/km_select.js:41
- `_orientOf` → js/ui/maps/gui-editor/ge_util.js:16
- `_origin` → js/core/governor/gv_promote.js:22
- `_orphans` → js/debug/knob-master/km_catalog.js:38
- `_ov` → js/input/in_planet.js:12
- `_overflowWarned` → js/core/que-ops/qo_tick.js:10
- `_overlap` → js/debug/de_panel-arrange.js:42
- `_owned` → js/core/render-pulse/rp_red.js:13
- `_packEntry` → js/core/future-cache/fc_pack.js:7
- `_packMinimized` → js/debug/router/dr_dock.js:104
- `_pad` → js/debug/ai/ai_util.js:108
- `_padMs` → js/core/co_post-buffer.js:30
- `_pageLayout` → js/ui/maps/gui-editor/ge_layout.js:24
- `_paint` → js/debug/measure/mx_run.js:139 · js/main/mn_veil.js:105 · js/ui/virtual/vs_port.js:89
- `_paintBadge` → js/debug/console-view/cv_rows.js:114
- `_paintButton` → js/ui/maps/gui-materializer/gm_paint.js:40
- `_paintGraph` → js/debug/flow/fl_port.js:159
- `_paintHistory` → js/debug/ai/ai_history.js:324
- `_paintItem` → js/input/maps/static/aims/am_state.js:89
- `_paintMaster` → js/debug/console-view/cv_master.js:28
- `_paintMore` → js/debug/ai/ai_templates.js:215
- `_paintRegion` → js/rendering/re_accumulator.js:122
- `_paintRow` → js/debug/console-view/cv_rows.js:120
- `_paints` → js/core/render-pulse/rp_auto-m1.js:17
- `_paintShare` → js/debug/ai/ai_share.js:202
- `_paintSlider` → js/debug/console-view/cv_slider.js:102
- `_paintTabs` → js/ui/maps/menubar/mb_mount.js:242
- `_paintTodo` → js/debug/ai/ai_todo.js:248
- `_paintVerdict` → js/debug/flow/fl_port.js:127
- `_paintWheel` → js/debug/work-wheel/ww_render.js:94
- `_pairSoft` → js/physics/ph_collisions.js:11
- `_palette` → js/debug/de_stat-charts.js:19
- `_panelCandidates` → js/input/maps/static/ma_aims-cast.js:12
- `_panelHz` → js/debug/measure/mx_run.js:252
- `_panelKey` → js/debug/de_panel-trail.js:25
- `_panelRect` → js/debug/router/dr_selection.js:7
- `_panelViewFit` → js/input/in_ui.js:131
- `_panelZoomBy` → js/input/in_ui.js:130
- `_panelZoomMode` → js/input/in_ui.js:108
- `_panelZoomTrack` → js/input/in_ui.js:159
- `_parseLines` → js/debug/panel/pn_parse.js:8
- `_pc` → js/debug/ai/ai_fidelity.js:26
- `_pct` → js/debug/ai/ai_fidelity.js:25
- `_pending` → js/debug/ai/ai_clip.js:22 · js/rendering/re_noise-mask.js:260
- `_pendingIs` → js/input/droplist/dl_debug.js:21
- `_permanentIds` → js/ui/maps/gui-editor/ge_util.js:45
- `_phaseAt` → js/core/render-pulse/rp_adapt.js:10 · js/core/render-pulse/rp_auto-m1.js:15
- `_pianoTab` → js/input/droplist/dl_system.js:45
- `_pianoWidget` → js/ui/maps/gui-materializer/gm_widgets.js:249
- `_pick` → js/entities/noon-titan/nt_consts.js:48
- `_pickerDead` → js/debug/ai/ai_share.js:11
- `_pickKey` → js/debug/auto-tuner/at_trial.js:8
- `_pickWindow` → js/core/render-pulse/rp_adapt.js:19 · js/core/render-pulse/rp_auto-m1.js:28
- `_pingContention` → js/debug/de_vsync-probe.js:114
- `_pins` → js/debug/knob-master/km_pin.js:27
- `_pinToAll` → js/ui/maps/gui-editor/ge_pin.js:18
- `_place` → js/input/maps/static/ma_aims-profiles.js:57 · js/ui/ui_update-feed.js:89
- `_placeFirstFree` → js/ui/maps/gui-editor/ge_layout.js:8
- `_placeKeyboard` → js/ui/maps/gui-editor/ge_layout.js:152
- `_plantBrush` → js/input/in_planet.js:90
- `_plantOne` → js/input/in_planet.js:108
- `_pointerPick` → js/input/in_selection-tool.js:136
- `_pointInPolygon` → js/input/in_selection-tool.js:151
- `_points` → js/debug/ai/touch/tc_routes.js:34
- `_portWidget` → js/ui/maps/gui-materializer/gm_widgets.js:287
- `_postBudgetMs` → js/core/que-ops/qo_lane.js:15
- `_postLaneOn` → js/core/que-ops/qo_lane.js:7
- `_postPad` → js/core/que-ops/qo_lane.js:10
- `_predictMs` → js/core/que-ops/qo_cost.js:20
- `_prep` → js/debug/flow/fl_port.js:116
- `_presenter` → js/debug/measure/mx_run.js:234
- `_prExport` → js/debug/ai/ai_profile.js:94
- `_primeBeats` → js/debug/ai/ai_prime.js:99
- `_primeCeiling` → js/debug/ai/ai_prime.js:129
- `_primeCount` → js/debug/ai/ai_prime.js:57
- `_primeDetectorNote` → js/debug/ai/ai_prime.js:303
- `_primeDoor` → js/debug/ai/ai_prime.js:65
- `_primeLast` → js/debug/ai/ai_prime.js:372
- `_primeNeed` → js/debug/ai/ai_prime.js:93
- `_primePanel` → js/debug/ai/ai_prime.js:115
- `_primeReport` → js/debug/ai/ai_prime.js:322
- `_primeRow` → js/debug/ai/ai_prime.js:146
- `_primeTarget` → js/debug/ai/ai_prime.js:119
- `_primeTargetNote` → js/debug/ai/ai_prime.js:138
- `_primeTrial` → js/debug/ai/ai_prime.js:75
- `_prImport` → js/debug/ai/ai_profile.js:122
- `_prName` → js/debug/ai/ai_profile.js:25
- `_probes` → js/core/ms-probe/ms_entry.js:49 · js/core/ms-probe/ms_read.js:7
- `_profiles` → js/input/maps/static/ma_aims-profiles.js:70
- `_profilesFor` → js/debug/panel/pn_summary.js:48
- `_profileTap` → js/debug/ai/ai_profile.js:159
- `_proxy` → js/core/governor/gv_overrides.js:181
- `_prPage` → js/debug/ai/ai_profile.js:31
- `_prPrefs` → js/debug/ai/ai_profile.js:62
- `_push` → js/debug/measure/mx_run.js:26 · js/ui/ui_update-feed.js:120
- `_pushHist` → js/debug/stats-lab/sl_util.js:19
- `_queue` → js/debug/de_graph-bake.js:73
- `_queueBake` → js/rendering/effects/ef_nova.js:150
- `_queueCap` → js/core/que-ops/qo_cost.js:48
- `_r` → js/core/co_atlas-ledger.js:11 · js/heat/maps/dynamic/ma_burn-map.js:8 · js/physics/maps/dynamic/gravity-field/gf_state.js:13 · js/physics/maps/static/ma_sun-grav-map.js:19
- `_raf` → js/debug/de_benchmark.js:95
- `_RANDOM_ID` → js/core/que-ops/qo_cost.js:9
- `_rangeMap` → js/core/co_prefs-store.js:18
- `_ratioStep` → js/debug/de_tetris-fan.js:296
- `_rawApply` → js/debug/ai/hello/he_raw.js:36
- `_rawReport` → js/debug/ai/hello/he_raw.js:81
- `_rawUnclassified` → js/debug/ai/hello/he_raw.js:69
- `_rawVerify` → js/debug/ai/hello/he_raw.js:53
- `_read` → js/debug/de_bench-schedule.js:20 · js/debug/history/hi_store.js:13 · js/debug/history/hi_todo.js:34 · js/debug/profile/pr_store.js:12 · js/debug/stats-lab/sl_util.js:28
- `_reader` → js/debug/fps-piano/fp_port.js:186
- `_readIndex` → js/debug/measure/mx_pages.js:41
- `_real` → js/debug/knob-master/km_select.js:47
- `_rebuild` → js/ui/maps/ma_page-contexts.js:139
- `_rebuildAimsMap` → js/debug/router/dr_layout.js:137
- `_recall` → js/debug/ai/ai_say.js:30
- `_record` → js/core/ms-probe/ms_entry.js:17
- `_recordMs` → js/core/que-ops/qo_cost.js:26
- `_recordUndo` → js/core/governor/gv_overrides.js:15
- `_rect` → js/debug/de_panel-arrange.js:40 · js/debug/de_panel-trail.js:72
- `_rectMeets` → js/core/co_post-buffer.js:287
- `_refreshOnce` → js/debug/console-view/cv_sync.js:57
- `_reg` → js/core/co_post-buffer.js:26
- `_registry` → js/core/governor/gv_registry.js:3
- `_regrid` → js/debug/ai/ai_ops.js:239
- `_releaseAll` → js/input/debug/id_state.js:108
- `_released` → js/core/render-pulse/rp_red.js:20
- `_render` → js/debug/de_check-list.js:85 · js/ui/maps/gui-editor/ge_render.js:8 · js/ui/maps/gui-materializer/gm_tick.js:63
- `_renderAnchored` → js/debug/work-wheel/ww_render.js:62
- `_RENDERERS` → js/debug/de_stat-charts.js:135
- `_renderHosted` → js/debug/work-wheel/ww_render.js:33
- `_renderInner` → js/ui/maps/ma_panel-port.js:126
- `_renderLevel` → js/debug/ai/legend/lg_view.js:130
- `_report` → js/debug/ai/ai_say.js:25
- `_requireDouble` → js/debug/knob-master/km_select.js:42
- `_rescue` → js/debug/auto-tuner/at_step.js:18
- `_reset` → js/core/dormancy/dm_classify.js:148 · js/debug/de_trajectory-preview.js:169
- `_resetDirty` → js/rendering/re_pixel-verse.js:22
- `_resetSampler` → js/boot/bo_paster.js:181
- `_resetStats` → js/core/que-ops/qo_life.js:8
- `_resize` → js/ui/maps/gui-editor/ge_fit.js:30
- `_reskinSliders` → js/debug/console-view/cv_slider.js:138
- `_resolve` → js/input/maps/static/aims/am_resolve.js:9 · js/ui/maps/ma_panel-port.js:56
- `_resolveContext` → js/ui/maps/gui-materializer/gm_shell.js:81
- `_resolveLayout` → js/ui/ui_canvas-satellites.js:52
- `_resolveLive` → js/input/in_selection-tool.js:183
- `_resolvePage` → js/ui/maps/gui-materializer/gm_shell.js:105
- `_resolveValue` → js/debug/panel/pn_data.js:13
- `_restoreAll` → js/core/render-pulse/rp_red.js:26
- `_restorePanels` → js/debug/router/dr_modes.js:128
- `_restyle` → js/ui/ui_update-feed.js:80
- `_retire` → js/ui/ui_update-feed.js:99
- `_rev` → js/core/render-pulse/rp_red.js:19
- `_revertTrial` → js/debug/auto-tuner/at_trial.js:26
- `_revertWeird` → js/debug/auto-tuner/at_trial.js:39
- `_ring` → js/debug/stats-lab/sl_util.js:14
- `_ringBytes` → js/rendering/re_accumulator.js:289
- `_rng` → js/rendering/sun/su_tentacle-loop.js:15
- `_rotationQueue` → js/debug/de_benchmark.js:302
- `_roundedRectPoints` → js/ui/ui_update-pop.js:175
- `_router` → js/ui/maps/ma_panel-port.js:54
- `_row` → js/debug/de_check-list.js:160 · js/debug/de_stats-export.js:9
- `_rowH` → js/debug/de_panel-info.js:54
- `_rows` → js/debug/knob-master/km_catalog.js:36 · js/debug/knob-master/km_page.js:100 · js/debug/stats-lab/sl_rows.js:6
- `_rowY` → js/debug/de_panel-info.js:55
- `_rpNext` → js/input/droplist/dl_render-path.js:10
- `_rpSay` → js/input/droplist/dl_render-path.js:12
- `_rr` → js/debug/de_slider-atlas.js:44
- `_rrPath` → js/debug/de_master-slider-renderer.js:13
- `_run` → js/ui/ui_update-pop.js:249
- `_rungIndex` → js/core/governors/go_resolution-governor.js:17
- `_runList` → js/debug/ai/ai_ops.js:106
- `_safeLerp` → js/rendering/re_tween-renderer.js:23
- `_sample` → js/debug/ai/ai_stats.js:11 · js/debug/measure/mx_run.js:41
- `_sampleNote` → js/debug/ai/ai_stats.js:59
- `_samples` → js/core/co_mem-probe.js:110 · js/core/render-pulse/rp_adapt.js:12
- `_satelliteCandidates` → js/input/maps/static/ma_aims-cast.js:7
- `_sats` → js/ui/ui_canvas-satellites.js:73
- `_save` → js/debug/de_button-rebind.js:42 · js/debug/de_check-list.js:26 · js/debug/stats-lab/sl_rows.js:77 · js/ui/maps/gui-editor/ge_shell.js:172
- `_saveAdded` → js/ui/maps/ma_page-contexts.js:122
- `_saveOpen` → js/ui/maps/gui-editor/ge_drop.js:36
- `_say` → js/debug/ai/ai_say.js:9 · js/ui/maps/menubar/mb_bind.js:110
- `_schedule` → js/debug/de_memos.js:31
- `_scope` → js/core/governor/gv_registry.js:26
- `_score` → js/boot/bo_paster.js:154
- `_screenH` → js/input/maps/static/aims/am_map.js:12
- `_screenW` → js/input/maps/static/aims/am_map.js:11
- `_scroll` → js/debug/knob-master/km_page.js:99
- `_sd` → js/debug/measure/mx_run.js:35
- `_sealSizing` → js/ui/maps/gui-editor/ge_fit.js:40
- `_secOpen` → js/ui/maps/gui-editor/ge_drop.js:40
- `_section` → js/input/droplist/dl_core.js:15
- `_sectionHead` → js/ui/maps/gui-editor/ge_drop.js:52
- `_SEED_MS` → js/core/co_post-buffer.js:24 · js/core/que-ops/qo_cost.js:8
- `_seedStreaks` → js/rendering/effects/ef_nova.js:134
- `_seen` → js/core/co_future-cache.js:14 · js/core/co_ms-probe.js:15 · js/core/maps/map-rule/mr_body-fields.js:69 · js/core/render-pulse/rp_auto-m1.js:19 · js/debug/de_ai-console.js:45 · js/debug/de_console-view.js:13 · js/debug/de_panel.js:76 · js/debug/de_router.js:16 · js/debug/de_work-wheel.js:15 · js/input/in_debug.js:12 · js/physics/maps/dynamic/gravity-field/gf_consts.js:8 · js/ui/maps/ma_gui-materializer.js:12 · js/ui/maps/ma_gui-menubar.js:16 · js/ui/maps/ma_html-gui-editor.js:20
- `_seenKeys` → js/core/co_dormancy.js:12 · js/debug/ai/ai_curve.js:12 · js/debug/de_auto-tuner.js:12 · js/debug/de_export-config.js:11 · js/debug/de_panel-master.js:10 · js/debug/de_selection-panel-extras.js:11 · js/debug/de_stats-lab.js:11 · js/entities/en_noon-titan.js:11 · js/input/maps/static/ma_aims.js:16 · js/physics/maps/dynamic/ma_gravity-field.js:15 · js/rendering/re_debug-renderer.js:19 · js/rendering/re_effects.js:12
- `_sel` → js/debug/knob-master/km_select.js:40
- `_select` → js/debug/de_stats-editor.js:37
- `_selectionIcons` → js/debug/router/dr_selection.js:35
- `_selectionWorldRect` → js/debug/selection-extras/se_state.js:40
- `_seq` → js/core/render-pulse/rp_adapt.js:16 · js/core/render-pulse/rp_auto-m1.js:25 · js/debug/de_graph-panel.js:8
- `_session` → js/debug/de_benchmark.js:313
- `_setStatus` → js/debug/de_benchmark.js:127
- `_settle` → js/core/que-ops/qo_queue.js:14
- `_SETTLE_MS` → js/main/mn_viewport.js:72
- `_shadowTick` → js/core/future-cache/fc_shadow.js:15
- `_shareBlocker` → js/debug/ai/ai_share.js:32
- `_shareBrief` → js/debug/ai/ai_share.js:105
- `_shareConfirm` → js/debug/ai/share/sh_confirm.js:7
- `_shareFire` → js/debug/ai/ai_share.js:126
- `_sharePaste` → js/debug/ai/share/sh_paste.js:5
- `_sharePayload` → js/debug/ai/ai_share.js:81
- `_shareTap` → js/debug/ai/share/sh_paste.js:29
- `_shelfPack` → js/debug/de_tetris-fan.js:222
- `_shellName` → js/debug/ai/ai_history.js:314
- `_show` → js/ui/ui_session-clock.js:60
- `_showBulb` → js/input/input/ii_module.js:43
- `_showInfo` → js/ui/maps/gui-mode/gm_map.js:214
- `_showSatManual` → js/ui/maps/gui-editor/ge_sats.js:175
- `_sig` → js/core/future-cache/fc_state.js:32
- `_sigMatches` → js/core/future-cache/fc_state.js:41
- `_sizeOf` → js/debug/profile/pr_prefs.js:77 · js/ui/maps/ma_panel-port.js:81
- `_skip` → js/core/render-pulse/rp_auto-m1.js:20
- `_sleep` → js/physics/maps/dynamic/gravity-field/gf_state.js:70
- `_sliderScale` → js/debug/de_slider-atlas.js:20
- `_slots` → js/core/render-pulse/rp_auto-m1.js:39
- `_slug` → js/ui/maps/ma_page-contexts.js:235
- `_smooth` → js/core/maps/map-rule/mr_renter.js:207
- `_snap` → js/debug/flow/fl_port.js:42
- `_snapDensity` → js/rendering/re_dot-atlas-renderer.js:39
- `_snapshot` → js/ui/maps/gui-mode/gm_map.js:121
- `_sources` → js/core/co_mem-probe.js:42
- `_sourceSelect` → js/debug/de_stats-editor.js:51
- `_spacing` → js/core/render-pulse/rp_red.js:16
- `_spawn` → js/ui/ui_update-pop.js:242
- `_spawnPlanet` → js/input/in_planet.js:133
- `_spawnTo` → js/debug/de_benchmark.js:244
- `_spec` → js/debug/ai/bytes/by_map.js:42
- `_split` → js/debug/measure/mx_pages.js:71 · js/ui/maps/gui-editor/ge_io.js:76
- `_splitFeed` → js/debug/ai/ai_split.js:30
- `_splitPaint` → js/debug/ai/ai_split.js:36
- `_spTrackPos` → js/input/in_ui.js:88
- `_src` → js/ui/virtual/vs_port.js:35
- `_stabilize` → js/debug/ai/ai_ops.js:227
- `_stamp` → js/debug/de_panel-trail.js:62
- `_startKnobTick` → js/ui/maps/gui-editor/ge_knobtick.js:13
- `_starved` → js/core/render-pulse/rp_auto-m1.js:18
- `_state` → js/core/que-ops/qo_config.js:40 · js/input/maps/static/ma_aims-edge.js:7
- `_static` → js/core/co_mem-probe.js:41
- `_stats` → js/debug/ai/ai_stats.js:67 · js/ui/maps/ma_knob-list.js:9
- `_statsMode` → js/debug/console-view/cv_shell.js:16 · js/debug/router/dr_shell.js:81 · js/debug/router/dr_shell.js:82
- `_step` → js/core/governor/gv_class.js:107 · js/core/governors/go_resolution-governor.js:83 · js/debug/auto-tuner/at_step.js:43 · js/debug/de_panel-arrange.js:116
- `_STEP_COST_EMA` → js/main/mn_step.js:13
- `_stepDown` → js/core/render-pulse/rp_auto-m1.js:45
- `_stepSource` → js/input/droplist/dl_stats.js:52
- `_stepUp` → js/core/render-pulse/rp_auto-m1.js:53
- `_stopKnobTick` → js/ui/maps/gui-editor/ge_knobtick.js:58
- `_store` → js/core/future-cache/fc_state.js:62 · js/debug/de_ink.js:85 · js/ui/ui_bake.js:8
- `_stride` → js/core/render-pulse/rp_adapt.js:15
- `_styled` → js/debug/de_memos.js:10
- `_submit` → js/debug/ai/ai_shell.js:322
- `_subShare` → js/physics/maps/dynamic/gravity-field/gf_gather.js:100
- `_sunCache` → js/rendering/re_sun.js:15
- `_sunCacheCanvas` → js/rendering/re_sun.js:19
- `_sunCacheColorKey` → js/rendering/re_sun.js:17
- `_sunCacheRadius` → js/rendering/re_sun.js:16
- `_sunCacheTime` → js/rendering/re_sun.js:18
- `_sunCounts` → js/rendering/re_sun.js:107
- `_sunOut` → js/physics/tick/pt_gravity.js:9
- `_svMap` → js/physics/tick/pt_view.js:4
- `_svStamp` → js/physics/tick/pt_view.js:5
- `_swatch` → js/debug/fps-piano/fp_board.js:27
- `_swatchOf` → js/debug/fps-piano/fp_board.js:34
- `_sweepAtLoad` → js/debug/ai/hello/he_sweep.js:23
- `_sweepReport` → js/debug/ai/hello/he_sweep.js:93
- `_syncBase` → js/core/render-pulse/rp_red.js:36
- `_syncCard` → js/debug/work-wheel/ww_card.js:7
- `_syncDebug` → js/ui/maps/gui-editor/ge_debugpos.js:15
- `_syncFinalPointer` → js/input/input/ii_chain.js:48
- `_syncInfoBtn` → js/ui/maps/gui-mode/gm_map.js:167
- `_syncSlider` → js/debug/console-view/cv_slider.js:67
- `_syncStates` → js/ui/maps/gui-materializer/gm_paint.js:8
- `_syncStatesInner` → js/ui/maps/gui-materializer/gm_paint.js:18
- `_tdAdd` → js/debug/ai/ai_todo.js:191
- `_tdByCategory` → js/debug/ai/ai_todo.js:123
- `_tdBySettle` → js/debug/ai/ai_todo.js:139
- `_tdCheck` → js/debug/ai/ai_todo.js:180
- `_tdDone` → js/debug/ai/ai_todo.js:207
- `_tdHelp` → js/debug/ai/ai_todo.js:48
- `_tdInstructions` → js/debug/ai/ai_todo.js:221
- `_tdList` → js/debug/ai/ai_todo.js:76
- `_tdMine` → js/debug/ai/ai_todo.js:157
- `_tdSetSettle` → js/debug/ai/ai_todo.js:169
- `_tick` → js/core/que-ops/qo_tick.js:13 · js/debug/measure/mx_run.js:123 · js/input/in_keyboard.js:50 · js/ui/maps/gui-materializer/gm_tick.js:19
- `_tickerText` → js/debug/selection-extras/se_draw.js:11
- `_ticks` → js/core/co_anim-ops.js:10
- `_tickShots` → js/entities/noon-titan/nt_tick.js:141
- `_tickSiege` → js/entities/noon-titan/nt_tick.js:47
- `_tickTimer` → js/input/in_keyboard.js:21
- `_timedShadowTick` → js/core/future-cache/fc_shadow.js:140
- `_timeLeft` → js/debug/de_benchmark.js:133
- `_timer` → js/debug/de_memos.js:8 · js/debug/knob-master/km_input.js:39 · js/debug/profile/pr_store.js:20
- `_timeText` → js/debug/de_benchmark.js:134
- `_toast` → js/core/co_prefs-store.js:244 · js/debug/de_check-list.js:288
- `_toc` → js/debug/ai/legend/lg_view.js:177
- `_todoTap` → js/debug/ai/ai_todo.js:30
- `_toggle` → js/ui/maps/menubar/mb_mount.js:218
- `_toggleDesc` → js/debug/console-view/cv_rows.js:162
- `_toggleSec` → js/ui/maps/gui-editor/ge_drop.js:42
- `_toggleSlider` → js/debug/console-view/cv_slider.js:6
- `_tooSmall` → js/debug/fps-piano/fp_port.js:150
- `_toPanel` → js/input/debug/id_state.js:12
- `_toPianoPage` → js/input/droplist/dl_system.js:24
- `_topPad` → js/ui/maps/gui-editor/ge_grid.js:84
- `_topPx` → js/ui/ui_update-feed.js:61
- `_touchCapture` → js/debug/ai/ai_touch.js:52
- `_touchProbe` → js/debug/ai/ai_touch.js:70
- `_touchReport` → js/debug/ai/ai_touch.js:96
- `_tplAdd` → js/debug/ai/ai_templates.js:60
- `_tplList` → js/debug/ai/ai_templates.js:29
- `_tplQueue` → js/debug/ai/ai_templates.js:69
- `_tplRun` → js/debug/ai/ai_templates.js:84
- `_tplShow` → js/debug/ai/ai_templates.js:45
- `_transcript` → js/debug/ai/ai_say.js:36
- `_transformKey` → js/debug/de_panel-trail.js:32
- `_transport` → js/debug/measure/mx_run.js:244
- `_trayDrop` → js/debug/ai/share/sh_tray.js:61
- `_trayList` → js/debug/ai/share/sh_tray.js:53
- `_trayPick` → js/debug/ai/share/sh_tray.js:73
- `_tune` → js/debug/console-view/cv_slider.js:122
- `_ui` → js/debug/de_button-rebind.js:47
- `_unbind` → js/debug/ai/touch/tc_routes.js:35
- `_uniq` → js/debug/ai/ai_templates.js:10
- `_unpinFromAll` → js/ui/maps/gui-editor/ge_pin.js:35
- `_updateFPS` → js/core/que-ops/qo_life.js:25
- `_updateSlider` → js/debug/panel/pn_pointer.js:198
- `_updateSpeedUI` → js/input/in_ui.js:167
- `_updateTabs` → js/debug/console-view/cv_sync.js:12
- `_upper` → js/input/in_virtual-keyboard.js:123
- `_upRef` → js/input/in_keyboard.js:23
- `_v3` → js/physics/maps/dynamic/gravity-field/gf_consts.js:7
- `_vals` → js/core/maps/map-rule/mr_body-fields.js:10
- `_vaultBytes` → js/core/co_mem-probe.js:76
- `_vh` → js/debug/ai/ai_frame.js:9
- `_view` → js/debug/de_sat-blobs.js:10
- `_viewRect` → js/debug/de_benchmark.js:234
- `_viewTick` → js/ui/maps/gui-materializer/gm_tick.js:169
- `_viewWidget` → js/ui/maps/gui-materializer/gm_widgets.js:199
- `_virtual` → js/debug/knob-master/km_select.js:48
- `_visible` → js/debug/de_tetris-fan.js:220 · js/ui/light_tuning_layer.js:44
- `_visibleSats` → js/ui/ui_canvas-satellites.js:126
- `_vp` → js/debug/fps-piano/fp_state.js:43
- `_vw` → js/debug/ai/ai_frame.js:8
- `_waitForConfig` → js/debug/console-view/cv_shell.js:133
- `_waitFrames` → js/debug/de_benchmark.js:96
- `_wantFw` → js/debug/work-wheel/ww_life.js:10
- `_warmAtlas` → js/debug/ai/ai_ops.js:207
- `_warned` → js/debug/de_memos.js:9
- `_wh` → js/ui/maps/gui-editor/ge_shell.js:27
- `_wheelWidget` → js/ui/maps/gui-materializer/gm_widgets.js:216
- `_whereIsIt` → js/debug/ai/share/sh_where.js:6
- `_window` → js/core/co_post-buffer.js:32 · js/core/render-pulse/rp_adapt.js:11 · js/core/render-pulse/rp_auto-m1.js:16
- `_wireInfoButton` → js/ui/maps/gui-mode/gm_map.js:158
- `_wireScroll` → js/debug/ai/legend/lg_view.js:208
- `_wireWidget` → js/ui/maps/gui-editor/ge_widgets.js:189
- `_world` → js/debug/de_ai-plan.js:164
- `_wrapGuard` → js/core/future-cache/fc_play.js:63
- `_write` → js/debug/de_bench-schedule.js:33 · js/debug/history/hi_store.js:17 · js/debug/history/hi_todo.js:38 · js/debug/profile/pr_store.js:18
- `_writeIndex` → js/debug/measure/mx_pages.js:45
- `_writeNow` → js/debug/de_memos.js:18
- `_zmTrackPos` → js/input/in_ui.js:97
- `_zoomRange` → js/debug/selection-extras/se_draw.js:19
- `AB_DIVE` → js/debug/ai/legend/wiki/lw_ab.js:9
- `abort` → js/debug/measure/mx_run.js:207
- `aborted` → js/debug/ai/ai_ops.js:132
- `absorb` → js/core/maps/map-rule/mr_renter.js:241
- `absorb2` → js/core/maps/map-rule/mr_renter.js:249
- `absorbInto` → js/core/maps/map-rule/mr_force-field.js:26
- `accent` → js/debug/de_ink.js:53
- `accentRgb` → js/debug/de_ink.js:60
- `accept` → js/core/co_quality-ladder.js:24
- `accumFeedback` → js/core/governor/gv_trail.js:10
- `Accumulator` → js/rendering/re_accumulator.js:19
- `ACTIONS` → js/debug/de_button-rebind.js:10
- `actions` → js/debug/de_button-rebind.js:204
- `active` → js/core/future-cache/fc_query.js:20 · js/core/governor/gv_gain.js:113 · js/debug/de_physics-counter.js:58 · js/debug/knob-master/km_input.js:95 · js/input/in_selection-tool.js:36 · js/input/maps/static/ma_aims-profiles.js:74 · js/physics/maps/dynamic/gravity-field/gf_state.js:66 · js/ui/light_tuning_layer.js:79 · js/ui/maps/ma_page-contexts.js:307
- `activeCombo` → js/input/in_keyboard.js:144
- `activeCount` → js/debug/de_map-overlays.js:28
- `activeProfile` → js/core/governors/go_governor-profiles.js:77 · js/debug/de_trail-profiles.js:32
- `add` → js/core/governor/gv_class.js:77 · js/debug/de_physics-counter.js:60 · js/debug/history/hi_store.js:25 · js/debug/history/hi_todo.js:45 · js/tuning/tu_tuning-layer.js:22
- `addFlash` → js/physics/ph_creation.js:9
- `addNova` → js/physics/ph_creation.js:21
- `addPage` → js/ui/maps/ma_page-contexts.js:254
- `addressOf` → js/debug/flow/fl_model.js:122
- `addRow` → js/debug/stats-lab/sl_rows.js:13
- `adopt` → js/debug/work-wheel/ww_life.js:102
- `advance` → js/rendering/re_noise-mask.js:201 · js/rendering/re_partial.js:209
- `ageOf` → js/rendering/re_partial.js:171
- `AI_EXAMPLES` → js/debug/ai/learn/ma_ai-examples.js:18
- `AI_VOICES` → js/debug/ai/learn/ma_ai-voices.js:19
- `AiConsole` → js/debug/de_ai-console.js:56
- `AIM_OFFSET_X` → js/input/maps/static/aims/am_state.js:11
- `AIM_OFFSET_Y` → js/input/maps/static/aims/am_state.js:12
- `AIM_RADIUS` → js/input/maps/static/aims/am_state.js:10
- `Aims` → js/input/maps/static/ma_aims.js:26
- `AIMS_CHARGE_MS` → js/input/input/ii_module.js:22
- `aimsCaptured` → js/input/input/ii_module.js:65
- `AimsCast` → js/input/maps/static/ma_aims-cast.js:39
- `AimsEdge` → js/input/maps/static/ma_aims-edge.js:38
- `aimsPhase` → js/input/input/ii_module.js:67
- `AimsProfiles` → js/input/maps/static/ma_aims-profiles.js:73
- `aimsTick` → js/input/input/ii_module.js:232
- `ALIAS` → js/debug/ai/grow/gr_plan.js:106
- `all` → js/core/ms-probe/ms_read.js:9 · js/debug/de_memos.js:80 · js/debug/history/hi_store.js:55 · js/debug/history/hi_todo.js:147 · js/debug/measure/mx_pages.js:193 · js/input/maps/static/ma_aims-profiles.js:81
- `ALL_KNOBS` → js/debug/de_benchmark.js:65
- `ALL_TRACKED` → js/debug/de_draw-call-counter.js:90
- `allAsMap` → js/core/ms-probe/ms_read.js:24
- `allCandidates` → js/input/maps/static/ma_aims-cast.js:56
- `allHeld` → js/buttons/bu_button-registry.js:82
- `allKeysOn` → js/core/co_render-pulse.js:146
- `allOff` → js/debug/de_map-overlays.js:26 · js/debug/knob-master/km_probe.js:78
- `ALLOW_INLINE_NUDGE` → js/debug/panel/pn_flags.js:4
- `allowed` → js/input/debug/down/dn_marquee.js:11
- `alpha` → js/debug/de_ghost-view.js:16 · js/rendering/re_alpha-play.js:35
- `ALPHA_H` → js/debug/fps-piano/fp_const.js:188
- `AlphaPlay` → js/rendering/re_alpha-play.js:29
- `alphaT` → js/debug/fps-piano/fp_actions.js:88
- `ambient` → js/rendering/sun/su_knobs.js:12
- `anchor` → js/core/ms-probe/ms_anchor.js:7
- `ANCHOR_BODIES` → js/debug/ai/ai_prime.js:42
- `ANCHOR_EVERY` → js/debug/ai/ai_prime.js:41
- `ANCHORING` → js/core/ms-probe/ms_anchor.js:5
- `anchorSpan` → js/core/maps/map-rule/mr_maprule.js:13
- `anchorWatch` → js/core/maps/map-rule/mr_maprule.js:21
- `angle` → js/rendering/effects/ef_ash-overlay.js:57
- `ANIM` → js/debug/ai/fidelity/fi_anim.js:8
- `AnimOps` → js/core/co_anim-ops.js:38
- `animopsTick` → js/main/mn_frame-steps.js:53
- `apply` → js/camera/ca_camera.js:24 · js/core/co_prefs-store.js:100 · js/core/governor/gv_gain.js:162 · js/debug/de_panel-style.js:31 · js/ui/maps/gui-mode/gm_map.js:74
- `applyConfigToCSS` → js/config/cf_config-index.js:92
- `applyGravity` → js/physics/tick/pt_gravity.js:68
- `applyLut` → js/rendering/re_pixel-verse.js:111
- `applyPatternToPulse` → js/debug/fps-piano/fp_temporal.js:73
- `applyPreset` → js/debug/fps-piano/fp_temporal.js:104
- `applyProfile` → js/core/governors/go_governor-profiles.js:44 · js/debug/de_trail-profiles.js:17
- `applyRatioScale` → js/debug/panel/pn_mixer.js:48
- `applyTween` → js/rendering/re_tween-renderer.js:28
- `approve` → js/ui/maps/gui-editor/ge_layout.js:126
- `ARC_COLOR` → js/debug/de_panel-snap-guides.js:15
- `ARC_END` → js/debug/panel-master/pm_metrics.js:13
- `ARC_RADIUS` → js/debug/de_panel-snap-guides.js:12
- `ARC_START` → js/debug/panel-master/pm_metrics.js:12
- `ARCADE` → js/core/co_quality-ladder.js:6
- `ARCHIVE` → js/debug/ai/ai_hello.js:14
- `ARCHIVED_PAGES` → js/ui/maps/ma_page-contexts.js:193
- `arm` → js/boot/bo_paster.js:62 · js/debug/measure/mx_run.js:79
- `armed` → js/debug/knob-master/km_select.js:120
- `ARMOR_VREL` → js/entities/noon-titan/nt_consts.js:20
- `arrange` → js/debug/router/dr_arrange.js:5
- `arrangeTetris` → js/debug/router/dr_arrange.js:6
- `arrangeToggle` → js/debug/router/dr_arrange.js:67
- `ascii` → js/input/in_virtual-keyboard.js:128
- `ASH_COLORS` → js/rendering/effects/ef_ash-overlay.js:18
- `AshOverlay` → js/rendering/effects/ef_ash-overlay.js:23
- `ask` → js/ui/ui_update-pop.js:215
- `ASPECT_EPS` → js/ui/virtual/vs_constants.js:32
- `assume` → js/debug/de_ai-plan.js:71
- `AST_MAX` → js/core/co_state.js:45
- `AST_PALETTE` → js/core/co_state.js:34
- `AST_SPAWN_INTERVAL` → js/core/co_state.js:44
- `AsteroidsModule` → js/entities/en_asteroids.js:7
- `atlas` → js/rendering/sun/su_knobs.js:19
- `AtlasLedger` → js/core/co_atlas-ledger.js:20
- `attach` → js/debug/de_memos.js:92
- `au` → js/core/co_scale.js:58
- `audit` → js/input/in_key-health.js:127
- `auditKeys` → js/debug/profile/pr_prefs.js:60
- `AURA_CACHE_MAX` → js/rendering/effects/ef_body-glow-bake.js:10
- `AURA_PX` → js/rendering/effects/ef_body-glow-bake.js:9
- `AUTO_W` → js/debug/fps-piano/fp_const.js:193
- `autoLadder` → js/debug/de_benchmark.js:89
- `AutoM1` → js/core/render-pulse/rp_auto-m1.js:62
- `automate` → js/input/maps/static/ma_aims-edge.js:40
- `AUTOMATE_CLAMP_INSET` → js/input/maps/static/ma_aims-edge.js:5
- `autoScreenHz` → js/debug/fps-piano/fp_screen.js:89
- `AutoTuner` → js/debug/de_auto-tuner.js:22
- `AVG` → js/debug/ai/curve/cv_avg.js:6
- `AVG_DIVE` → js/debug/ai/legend/wiki/lw_avg.js:10
- `b36` → js/debug/ai/bytes/by_codec.js:19
- `b64` → js/debug/ai/carry/cy_post.js:26
- `backupDone` → js/debug/history/hi_store.js:146
- `backupDue` → js/debug/history/hi_store.js:136
- `badge` → js/debug/knob-master/km_probe.js:89
- `BADGE_W` → js/debug/knob-master/km_page.js:79
- `Bake` → js/debug/de_graph-bake.js:18 · js/ui/ui_bake.js:10
- `bake` → js/debug/measure/mx_bake.js:129 · js/rendering/sun/su_knobs.js:10
- `BAKE` → js/rendering/effects-module/em_bake.js:7
- `BAKE_LADDER` → js/debug/work-wheel/ww_util.js:9
- `bakeDesc` → js/debug/measure/mx_bake.js:71
- `bakeFrames` → js/core/governor/gv_screen.js:146
- `bakeStamp` → js/debug/measure/mx_bake.js:89
- `bakeSubtitle` → js/debug/measure/mx_bake.js:48
- `bakeTitle` → js/debug/measure/mx_bake.js:38
- `bakeVerdict` → js/debug/measure/mx_bake.js:101
- `BAND` → js/ui/maps/menubar/mb_metrics.js:3
- `BAND_DEFAULT` → js/ui/maps/gui-editor/ge_band.js:20
- `bandHeight` → js/ui/maps/menubar/mb_state.js:10
- `bands` → js/debug/de_vsync-probe.js:131
- `BANDS_DIVE` → js/debug/ai/legend/wiki/lw_bands.js:10
- `banish` → js/entities/noon-titan/nt_hurt.js:53
- `BASE` → js/config/cf_config-index.js:68 · js/core/governor/gv_input.js:10 · js/core/governor/gv_physics.js:34 · js/core/governor/gv_render.js:12 · js/debug/de_panel-style.js:7 · js/ui/maps/ma_knob-list.js:6
- `base` → js/core/governor/gv_overrides.js:173
- `BASE_COLS` → js/physics/maps/dynamic/gravity-field/gf_consts.js:4
- `BASE_TWIN` → js/ui/maps/gui-materializer/gm_util.js:19
- `BASE_URL` → js/debug/de_panel-info.js:7
- `baseDpr` → js/debug/knob-master/km_page.js:84
- `baseHz` → js/core/co_render-pulse.js:20
- `batchArcs` → js/rendering/re_particle-management.js:7
- `BATTERY` → js/debug/maps/ai-recipes/rc_battery.js:3
- `BatteryBadge` → js/debug/de_status-badges.js:103
- `beat` → js/debug/piano/pi_input.js:149 · js/rendering/re_partial.js:102
- `BEAT_MS` → js/debug/de_fps-detail.js:17 · js/ui/ui_session-clock.js:8
- `BEAT_TOL` → js/debug/piano/pi_core.js:21
- `beatFit` → js/debug/piano/pi_core.js:60
- `beatIndex` → js/core/co_render-pulse.js:83
- `beatMs` → js/debug/piano/pi_core.js:57
- `beatsIn` → js/debug/piano/pi_core.js:58
- `beatsMissed` → js/core/co_render-pulse.js:82
- `beatsPerPicture` → js/rendering/re_partial.js:118
- `begin` → js/debug/de_ai-plan.js:48 · js/debug/profile/pr_store.js:34
- `beginFrame` → js/core/co_que-ops.js:21 · js/core/co_render-pulse.js:161 · js/debug/de_draw-call-counter.js:23 · js/debug/de_vsync-probe.js:65 · js/rendering/re_accumulator.js:186
- `beginIfChanged` → js/debug/de_trajectory-preview.js:28
- `beginPanelDrag` → js/input/debug/down/dn_claim.js:41
- `bench` → js/rendering/re_pixel-verse.js:131
- `BENCH_CLUSTER` → js/ui/maps/gui-mode/gm_groups.js:4
- `BENCH_DIVE` → js/debug/ai/legend/wiki/lw_bench.js:10
- `Benchmark` → js/debug/de_benchmark.js:98
- `BenchSchedule` → js/debug/de_bench-schedule.js:38
- `better` → js/debug/history/hi_store.js:121
- `bind` → js/debug/knob-master/km_input.js:55 · js/input/in_hotkey-map.js:47 · js/input/in_keyboard.js:113
- `BIND` → js/ui/maps/menubar/mb_bind.js:3
- `bindings` → js/debug/de_button-rebind.js:203 · js/input/in_keyboard.js:18
- `bindKeys` → js/debug/de_knob-master.js:43
- `bindPointer` → js/input/maps/static/aims/am_pointer.js:8
- `birth` → js/rendering/sun/su_tentacle-loop.js:43
- `blankRecord` → js/debug/measure/mx_maps.js:23
- `blend` → js/rendering/re_pixel-verse.js:68
- `blendLayers` → js/input/maps/static/aims/am_layers.js:8
- `BLINDSPOT` → js/debug/checks/ck_clip-probe.js:111
- `BLIT` → js/rendering/sun/su_blit.js:7
- `blit` → js/rendering/sun/su_blit.js:8
- `BLOB` → js/debug/de_sat-blobs.js:6 · js/debug/de_tetris-fan.js:10
- `BlobCard` → js/ui/ui_update-pop.js:21
- `BLOCK` → js/debug/checks/ck_clip-probe.js:14
- `block` → js/input/debug/down/dn_claim.js:13
- `BLUR_SCALE` → js/ui/ui_selection-focus.js:9
- `Board` → js/debug/measure/mx_board.js:16
- `boardCols` → js/debug/fps-piano/fp_layout.js:27
- `boardHeadH` → js/debug/fps-piano/fp_const.js:176
- `boardRects` → js/debug/fps-piano/fp_rects.js:132
- `boardShape` → js/debug/fps-piano/fp_layout.js:45
- `bodies` → js/debug/ai/ai_ops.js:124
- `BodiesModule` → js/rendering/re_bodies.js:14
- `bodyCount` → js/debug/export-config/ec_capture.js:28
- `BodyCull` → js/rendering/re_cull.js:59
- `BodyFields` → js/core/maps/map-rule/mr_body-fields.js:12
- `BodyGlowBake` → js/rendering/effects/ef_body-glow-bake.js:30
- `bodyScreenBox` → js/rendering/re_cull.js:42
- `bodyStage` → js/input/debug/down/dn_controls.js:16
- `BootBadge` → js/debug/de_status-badges.js:33
- `bootButtons` → js/main/boot/bt_buttons.js:17
- `bootFinish` → js/main/boot/bt_finish.js:31
- `BootVeil` → js/main/mn_veil.js:30
- `bootWorld` → js/main/boot/bt_world.js:30
- `bottomLimit` → js/debug/fps-piano/fp_state.js:47
- `BOX_OFFSET_X` → js/ui/ui_zoom-enhancer.js:8
- `BOX_OFFSET_Y` → js/ui/ui_zoom-enhancer.js:9
- `BOX_SIZE` → js/ui/ui_zoom-enhancer.js:7
- `boxHitsRect` → js/rendering/re_cull.js:54
- `BREAK_GAP` → js/ui/ui_session-clock.js:6
- `bri` → js/rendering/effects-module/em_bake.js:46
- `BRUSH_SLOP` → js/input/in_planet.js:11
- `BRUSH_SPACING` → js/input/in_planet.js:10
- `BTN_GAP` → js/debug/controls/cn_metrics.js:8
- `BTN_H` → js/debug/controls/cn_metrics.js:7
- `BTN_W` → js/debug/controls/cn_metrics.js:6
- `bucket` → js/debug/piano/pi_core.js:101
- `budget` → js/core/co_que-ops.js:68
- `BUDGET` → js/rendering/effects-module/em_budget.js:6
- `budgetLeft` → js/core/co_render-pulse.js:236
- `budgetMs` → js/core/governors/go_resolution-governor.js:46
- `budgetUsed` → js/core/co_que-ops.js:90
- `bufferedAhead` → js/core/future-cache/fc_query.js:6
- `bufferedRange` → js/core/future-cache/fc_query.js:16
- `build` → js/boot/bo_paster.js:40 · js/debug/knob-master/km_catalog.js:70 · js/debug/knob-master/km_master.js:109
- `BUILD` → js/debug/panel/pn_build.js:7
- `buildLegend` → js/debug/ai/legend/lg_page.js:114
- `buildLines` → js/debug/panel/pn_build.js:8
- `buildOffsets` → js/debug/fps-piano/fp_temporal.js:39
- `buildPlan` → js/debug/de_check-list.js:221
- `buildTentaclePopulation` → js/rendering/sun/su_tentacle-loop.js:26
- `built` → js/debug/knob-master/km_catalog.js:62
- `BUILT_IN` → js/ui/maps/ma_page-contexts.js:53
- `BULB_FLASH_MS` → js/input/input/ii_module.js:32
- `BULB_RADIUS` → js/input/input/ii_module.js:31
- `bulbState` → js/input/input/ii_module.js:73
- `bumpStamp` → js/physics/tick/pt_view.js:7
- `BURN_LEVELS` → js/rendering/effects/ef_body-glow-bake.js:7
- `BURN_PX` → js/rendering/effects/ef_body-glow-bake.js:8
- `burningBodies` → js/heat/he_burning-system.js:124
- `BurningParticles` → js/rendering/effects/ef_burning-particles.js:8
- `BurningSystem` → js/heat/he_burning-system.js:8
- `BurnMap` → js/heat/maps/dynamic/ma_burn-map.js:5
- `burntConfig` → js/core/co_config.js:40
- `button` → js/debug/fps-piano/fp_layout.js:135
- `BUTTON_GAP` → js/debug/fps-piano/fp_const.js:191
- `BUTTON_H` → js/debug/fps-piano/fp_const.js:190
- `BUTTON_STEPS` → js/main/mn_boot.js:67
- `ButtonControl` → js/debug/controls/cn_button.js:8
- `buttonGrid` → js/debug/fps-piano/fp_layout.js:65
- `ButtonRebind` → js/debug/de_button-rebind.js:59
- `ButtonRegistry` → js/buttons/bu_button-registry.js:6
- `BUTTONS_DIVE` → js/debug/ai/legend/wiki/lw_buttons.js:10
- `buzzing` → js/debug/work-wheel/ww_life.js:8
- `BY_ID` → js/debug/de_bench-schedule.js:14
- `byCategory` → js/debug/history/hi_todo.js:157
- `bySection` → js/input/droplist/dl_core.js:48
- `bySettle` → js/debug/history/hi_todo.js:134
- `byteMap` → js/debug/ai/bytes/by_map.js:58
- `bytes` → js/debug/ai/ai_bytes.js:46
- `BYTES_DIVE` → js/debug/ai/legend/wiki/lw_bytes.js:9
- `byVersion` → js/debug/history/hi_todo.js:149
- `CacheGov` → js/core/governor/gv_cache.js:6
- `cacheTopUp` → js/main/mn_frame-steps.js:77
- `call` → js/core/ms-probe/ms_record.js:9
- `callAsync` → js/core/ms-probe/ms_record.js:18
- `calls` → js/debug/knob-master/km_probe.js:101
- `CameraModule` → js/camera/ca_camera.js:6
- `cancel` → js/debug/de_panel-arrange.js:137 · js/debug/de_trajectory-preview.js:164 · js/debug/knob-master/km_input.js:93
- `cancelHold` → js/buttons/bu_button-registry.js:56
- `candidates` → js/ui/ui_canvas-satellites.js:174
- `canvas` → js/main/mn_dom.js:3
- `CANVAS_EVERY_HALT` → js/core/governors/go_gui-governor.js:5
- `CanvasSatellites` → js/ui/ui_canvas-satellites.js:154
- `CAP` → js/debug/de_stats.js:4 · js/debug/measure/mx_bake.js:16
- `cap` → js/debug/measure/mx_pages.js:120
- `CAP_MAX` → js/debug/measure/mx_pages.js:22
- `CAP_MIN` → js/debug/measure/mx_pages.js:21
- `CAP_STEP` → js/debug/measure/mx_pages.js:23
- `CAPS_DIVE` → js/debug/ai/legend/wiki/lw_caps.js:9
- `CAPTURE` → js/debug/export-config/ec_capture.js:7
- `capture` → js/debug/export-config/ec_capture.js:33 · js/debug/fps-piano/fp_input.js:12 · js/input/debug/down/dn_claim.js:8
- `captureMs` → js/debug/export-config/ec_capture.js:23
- `captureRatioBaseline` → js/debug/panel/pn_mixer.js:33
- `captureSnapshot` → js/core/co_state-cache.js:28
- `captureStats` → js/debug/export-config/ec_capture.js:84
- `capturing` → js/debug/ai/touch/tc_routes.js:38
- `card` → js/debug/work-wheel/ww_card.js:6
- `carried` → js/rendering/re_alpha-play.js:54
- `carry` → js/debug/ai/ai_carry.js:16
- `CARRY_DIVE` → js/debug/ai/legend/wiki/lw_carry.js:12
- `CARRY_IMPORT` → js/debug/ai/carry/cy_import.js:6
- `CARRY_PANEL` → js/debug/ai/carry/cy_panel.js:5
- `CARRY_POST` → js/debug/ai/carry/cy_post.js:57
- `carryChunks` → js/debug/ai/carry/cy_chunk.js:21
- `carryId` → js/debug/ai/carry/cy_chunk.js:14
- `carryJoin` → js/debug/ai/carry/cy_chunk.js:58
- `carryShellIsTrapped` → js/debug/ai/ai_carry.js:9
- `cast` → js/input/maps/static/ma_aims-cast.js:41
- `CAT_ORDER` → js/debug/de_tetris-fan.js:21
- `CATEGORIES` → js/debug/history/hi_todo.js:9
- `CATEGORY` → js/debug/de_tetris-fan.js:13
- `caveat` → js/ui/virtual/vs_model.js:132
- `ceiling` → js/core/render-pulse/rp_auto-m1.js:66
- `ceilingMB` → js/core/co_atlas-ledger.js:44
- `CELL_GAP` → js/debug/fps-piano/fp_const.js:125
- `CELL_MIN` → js/debug/knob-master/km_page.js:76
- `CELL_PX` → js/physics/maps/dynamic/gravity-field/gf_consts.js:5
- `cellCenter` → js/core/maps/ma_field-grid.js:59
- `cellSize` → js/heat/maps/dynamic/ma_burn-map.js:22
- `census` → js/core/co_anim-ops.js:131 · js/core/co_atlas-ledger.js:54
- `centroid` → js/core/dormancy/dm_geom.js:10
- `changed` → js/debug/export-config/ec_report.js:13
- `CHART_TYPES` → js/debug/de_stat-charts.js:4
- `check` → js/debug/history/hi_todo.js:103
- `CHECK` → js/debug/maps/ai-recipes/rc_check.js:3
- `CHECKBOX_SIZE` → js/debug/controls/cn_metrics.js:15
- `CheckboxControl` → js/debug/controls/cn_checkbox.js:7
- `CheckList` → js/debug/de_check-list.js:6
- `checksum` → js/debug/ai/bytes/by_codec.js:187
- `checkupHz` → js/debug/fps-piano/fp_piano.js:70
- `childrenOf` → js/debug/flow/fl_model.js:141
- `chIndex` → js/core/maps/map-rule/mr_renter.js:77
- `chip` → js/debug/fps-piano/fp_paint.js:55
- `CHIP_GAP` → js/debug/fps-piano/fp_const.js:192
- `CHIP_SLOP` → js/debug/fps-piano/fp_const.js:243
- `CHIPS` → js/debug/maps/ma_ai-recipes.js:14
- `choose` → js/ui/ui_update-pop.js:222
- `chromeH` → js/debug/fps-piano/fp_const.js:238
- `chromeStage` → js/input/debug/down/dn_chrome.js:8
- `churn` → js/core/render-pulse/rp_red.js:61
- `CHURN_EMA` → js/core/render-pulse/rp_red.js:6
- `claim` → js/debug/flow/fl_port.js:59 · js/debug/fps-piano/fp_port.js:60 · js/debug/work-wheel/ww_life.js:69 · js/input/debug/down/dn_claim.js:24 · js/ui/maps/ma_panel-port.js:32 · js/ui/virtual/vs_port.js:56
- `claimHard` → js/input/debug/down/dn_claim.js:30
- `claims` → js/input/in_key-health.js:34
- `clamp` → js/core/co_math.js:6 · js/debug/de_panel-style.js:21 · js/input/maps/static/ma_aims-edge.js:73
- `clampAllToViewport` → js/debug/router/dr_layout.js:65
- `clampCap` → js/debug/measure/mx_pages.js:30
- `clampDiv` → js/debug/fps-piano/fp_temporal.js:13
- `clampedPx512` → js/rendering/re_dot-atlas.js:25
- `clampHz` → js/debug/fps-piano/fp_screen.js:34
- `clampSim` → js/debug/fps-piano/fp_temporal.js:32
- `clampToSpec` → js/ui/light_tuning_layer.js:64
- `CLASSES` → js/core/co_scale.js:18
- `CLASSIFY` → js/core/dormancy/dm_classify.js:9
- `classify` → js/core/dormancy/dm_classify.js:10 · js/debug/ai/touch/tc_probe.js:53
- `classifyKey` → js/debug/ai/carry/cy_class.js:26
- `classifyStore` → js/debug/ai/carry/cy_class.js:55
- `className` → js/core/co_scale.js:98
- `CLEAN_RUN` → js/core/render-pulse/rp_auto-m1.js:8
- `cleanAll` → js/ui/maps/gui-editor/ge_layout.js:211 · js/ui/maps/gui-editor/ge_shell.js:101
- `cleanDivisors` → js/debug/fps-piano/fp_const.js:107
- `cleanPage` → js/ui/maps/gui-editor/ge_layout.js:200 · js/ui/maps/gui-editor/ge_shell.js:100
- `clear` → js/boot/bo_paster.js:34 · js/core/co_atlas-ledger.js:34 · js/core/co_event-schedule.js:59 · js/core/co_gate.js:17 · js/core/co_mem-probe.js:153 · js/core/co_post-buffer.js:85 · js/core/co_prefs-store.js:210 · js/core/co_state-cache.js:107 · js/core/governor/gv_registry.js:43 · js/core/governors/go_master-governor.js:69 · js/core/maps/ma_field-grid.js:41 · js/core/maps/map-rule/mr_loose-fields.js:15 · js/core/maps/map-rule/mr_plane-fields.js:13 · js/debug/ai/split/sp_view.js:87 · js/debug/de_bench-schedule.js:69 · js/debug/de_memos.js:90 · js/debug/de_panel-snap-guides.js:152 · js/debug/history/hi_store.js:148 · js/debug/knob-master/km_pin.js:78 · js/debug/knob-master/km_select.js:126 · js/debug/measure/mx_board.js:87 · js/heat/maps/dynamic/ma_burn-map.js:26 · js/input/in_key-health.js:28 · js/rendering/re_accumulator.js:265 · js/rendering/re_pixel-verse.js:37 · js/rendering/re_sun-atlas.js:199 · js/ui/ui_update-feed.js:162
- `clearAll` → js/core/co_gate.js:18 · js/core/governors/go_tween-governor.js:51 · js/rendering/re_dot-atlas-renderer.js:101
- `clearHistory` → js/debug/export-config/ec_capture.js:82
- `clearKnobs` → js/core/co_prefs-store.js:225
- `clearRatioBaseline` → js/debug/panel/pn_mixer.js:60
- `clearRect` → js/rendering/re_pixel-verse.js:42
- `clearRows` → js/debug/stats-lab/sl_rows.js:70
- `clearSubject` → js/core/co_que-ops.js:62
- `clearTimer` → js/debug/knob-master/km_input.js:44
- `clearTraj` → js/debug/de_panel-arrange.js:24
- `clearUndo` → js/core/governor/gv_overrides.js:37
- `clearVirtual` → js/debug/knob-master/km_select.js:74
- `clip` → js/debug/ai/ai_clip.js:24
- `CLIP_DIVE` → js/debug/ai/legend/wiki/lw_clip.js:13
- `clipCaps` → js/debug/checks/ck_clip-probe.js:80
- `ClipProbe` → js/debug/checks/ck_clip-probe.js:179
- `cloneAsteroids` → js/core/future-cache/fc_util.js:34
- `cloneBodies` → js/core/future-cache/fc_util.js:19
- `cloneLoose` → js/core/future-cache/fc_util.js:31
- `close` → js/debug/ai/ai_shell.js:36 · js/debug/ai/legend/lg_view.js:51 · js/debug/de_button-rebind.js:84 · js/debug/de_check-list.js:71 · js/debug/de_sat-blobs.js:27 · js/debug/de_stats-editor.js:98 · js/debug/de_tetris-fan.js:40 · js/debug/fps-piano/fp_piano.js:81 · js/debug/measure/mx_run.js:158 · js/ui/maps/menubar/mb_mount.js:234
- `closeAll` → js/ui/maps/ma_page-contexts.js:303
- `closeAllDock` → js/debug/router/dr_dock.js:100
- `closeCard` → js/debug/de_status-badges.js:26
- `closeReadScope` → js/core/governor/gv_registry.js:29
- `CLS_DIVE` → js/debug/ai/legend/wiki/lw_cls.js:9
- `clusterRole` → js/ui/maps/gui-editor/ge_grid.js:99
- `cmd_ab` → js/debug/ai/ai_stats.js:120
- `cmd_avg` → js/debug/ai/curve/cv_avg.js:9
- `cmd_bands` → js/debug/ai/ai_world.js:251
- `cmd_bench` → js/debug/ai/ai_stamp.js:94
- `cmd_buttons` → js/debug/ai/ai_gui.js:72
- `cmd_bytes` → js/debug/ai/ai_bytes.js:66
- `cmd_caps` → js/debug/ai/share/sh_where.js:31
- `cmd_carry` → js/debug/ai/ai_carry.js:17
- `cmd_clip` → js/debug/ai/ai_clip.js:26
- `cmd_cls` → js/debug/ai/ai_say.js:80
- `cmd_copy` → js/debug/ai/ai_say.js:82
- `cmd_coverage` → js/debug/ai/ai_tree.js:21
- `cmd_curve` → js/debug/ai/curve/cv_curve.js:11
- `cmd_export` → js/debug/ai/ai_say.js:61
- `cmd_fidelity` → js/debug/ai/ai_fidelity.js:33
- `cmd_floor` → js/debug/ai/curve/cv_floor.js:9
- `cmd_flow` → js/debug/ai/ai_flow.js:22
- `cmd_frame` → js/debug/ai/ai_frame.js:109
- `cmd_gap` → js/debug/ai/ai_ops.js:18
- `cmd_grow` → js/debug/ai/ai_grow.js:45
- `cmd_hello` → js/debug/ai/ai_hello.js:91
- `cmd_hello_restore` → js/debug/ai/ai_hello.js:73
- `cmd_help` → js/debug/ai/ai_help.js:18
- `cmd_history` → js/debug/ai/ai_history.js:20
- `cmd_hour` → js/debug/ai/ai_measure.js:17
- `cmd_hour_stop` → js/debug/ai/ai_measure.js:48
- `cmd_ink` → js/debug/ai/ai_ink.js:32
- `cmd_intent` → js/debug/ai/ai_stamp.js:137
- `cmd_js` → js/debug/ai/ai_world.js:532
- `cmd_knob` → js/debug/ai/ai_gui.js:55
- `cmd_knobs` → js/debug/ai/ai_gui.js:33
- `cmd_layout` → js/debug/ai/ai_gui.js:12
- `cmd_learn` → js/debug/ai/ai_learn.js:31
- `cmd_ledger` → js/debug/ai/ai_tree.js:53
- `cmd_legend` → js/debug/ai/ai_help.js:13
- `cmd_man` → js/debug/ai/ai_man.js:6
- `cmd_mask` → js/debug/ai/ai_mask.js:17
- `cmd_mx` → js/debug/ai/ai_measure.js:69
- `cmd_page` → js/debug/ai/ai_measure.js:107
- `cmd_panels` → js/debug/ai/ai_gui.js:82
- `cmd_pianos` → js/debug/ai/ai_pianos.js:42
- `cmd_pixels` → js/debug/ai/ai_world.js:433
- `cmd_power` → js/debug/ai/ai_power.js:12
- `cmd_predict` → js/debug/ai/ai_world.js:408
- `cmd_prime` → js/debug/ai/ai_prime.js:153
- `cmd_probe` → js/debug/ai/ai_stats.js:79
- `cmd_profile` → js/debug/ai/ai_profile.js:14
- `cmd_rates` → js/debug/ai/ai_world.js:107
- `cmd_recipes` → js/debug/ai/ai_ops.js:27
- `cmd_report` → js/debug/ai/curve/cv_report.js:92
- `cmd_reset` → js/debug/ai/ai_world.js:49
- `cmd_residue` → js/debug/ai/ai_world.js:415
- `cmd_rest` → js/debug/ai/ai_ops.js:252
- `cmd_run` → js/debug/ai/ai_ops.js:37
- `cmd_scale` → js/debug/ai/ai_world.js:54
- `cmd_share` → js/debug/ai/ai_share.js:57
- `cmd_sim` → js/debug/ai/ai_world.js:24
- `cmd_smooth` → js/debug/ai/curve/cv_smooth.js:6
- `cmd_spawn` → js/debug/ai/ai_world.js:32
- `cmd_split` → js/debug/ai/ai_split.js:15
- `cmd_stamp` → js/debug/ai/ai_stamp.js:10
- `cmd_stars` → js/debug/ai/ai_world.js:68
- `cmd_stop` → js/debug/ai/ai_ops.js:12
- `cmd_sweep` → js/debug/ai/ai_ops.js:48
- `cmd_template` → js/debug/ai/ai_templates.js:16
- `cmd_todo` → js/debug/ai/ai_todo.js:33
- `cmd_touch` → js/debug/ai/ai_touch.js:39
- `cmd_tree` → js/debug/ai/ai_tree.js:8
- `cmd_version` → js/debug/ai/ai_history.js:250
- `cmd_warm` → js/debug/ai/ai_ops.js:168
- `coalesced` → js/debug/de_ops-ledger.js:48
- `COAST` → js/core/dormancy/dm_coast.js:6
- `coastK` → js/core/dormancy/dm_coast.js:9
- `coastMultiplier` → js/core/dormancy/dm_coast.js:11
- `coastPct` → js/debug/piano/pi_physics.js:115 · js/debug/piano/pi_texture.js:93
- `collapse` → js/ui/ui_update-pop.js:104
- `collapseAll` → js/debug/knob-master/km_page.js:177
- `collect` → js/core/co_prefs-store.js:55
- `collectInto` → js/debug/router/dr_dock.js:68
- `COLLISION_R` → js/core/co_config.js:19
- `CollisionFields` → js/core/maps/map-rule/mr_collision-fields.js:7
- `collisions` → js/input/in_keyboard.js:125
- `colOf` → js/core/maps/ma_field-grid.js:45
- `COLOR_PALETTE_COLS` → js/debug/controls/cn_metrics.js:17
- `COLOR_PALETTE_ITEM_SIZE` → js/debug/controls/cn_metrics.js:18
- `COLOR_SWATCH_W` → js/debug/controls/cn_metrics.js:16
- `colorOf` → js/input/in_key-health.js:112
- `ColorPalette` → js/core/co_color-palette.js:4
- `ColorPickerControl` → js/debug/controls/cn_color.js:8
- `COMMIT` → js/core/co_quality-ladder.js:10
- `commit` → js/debug/de_trajectory-preview.js:130 · js/input/in_virtual-keyboard.js:209
- `committable` → js/core/co_quality-ladder.js:30
- `compactDead` → js/physics/tick/pt_split.js:45
- `completed` → js/debug/de_ops-ledger.js:44
- `compressionAllowed` → js/input/in_selection-tool.js:29
- `compute` → js/debug/de_selection-vitals.js:6
- `computeBounds` → js/debug/de_master-slider-renderer.js:43
- `computeChargeRadius` → js/ui/ui_overlays.js:113
- `computeLayout` → js/debug/de_graph-panel.js:80 · js/debug/panel/pn_layout.js:9
- `computeSign` → js/input/maps/static/ma_aims-edge.js:54
- `CONFIDENCE` → js/core/co_mem-probe.js:20
- `CONFIG` → js/config/cf_config-index.js:89
- `config` → js/core/co_config.js:3 · js/core/co_que-ops.js:92 · js/ui/virtual/vs_port.js:47
- `ConfigMenuModule` → js/ui/ui_config-menu.js:5
- `configs` → js/ui/virtual/vs_port.js:54
- `CONFIRM` → js/debug/ai/share/sh_confirm.js:5
- `connected` → js/input/droplist/dl_core.js:60
- `ConsolePages` → js/debug/maps/ma_console-pages.js:7
- `ConsoleView` → js/debug/de_console-view.js:24
- `constants` → js/core/co_scale.js:47
- `constructor` → js/core/governor/gv_class.js:15 · js/core/maps/ma_field-grid.js:6 · js/core/maps/map-rule/mr_renter.js:9 · js/debug/de_draw-call-counter.js:93 · js/debug/de_graph-bake.js:19 · js/debug/de_graph-panel.js:11 · js/debug/de_panel.js:18 · js/debug/de_stats.js:7 · js/rendering/re_pixel-verse.js:12 · js/ui/ui_update-pop.js:22
- `consume` → js/input/debug/down/dn_claim.js:18
- `contains` → js/core/maps/ma_field-grid.js:55
- `contentHeight` → js/debug/de_panel-info.js:57 · js/debug/knob-master/km_page.js:179
- `CONTEXT_IDS` → js/ui/maps/ma_page-contexts.js:32
- `contextOf` → js/ui/maps/ma_page-contexts.js:33
- `CONTEXTS` → js/ui/maps/ma_page-contexts.js:14
- `contexts` → js/ui/maps/ma_page-contexts.js:311
- `CONTROL_TYPES` → js/input/debug/down/dn_controls.js:6
- `controlLayout` → js/debug/fps-piano/fp_layout.js:138
- `ControlRenderer` → js/debug/controls/cn_renderer.js:14
- `controlsStage` → js/input/debug/down/dn_controls.js:9
- `ControlType` → js/debug/controls/cn_type.js:3
- `convexHull` → js/core/co_math.js:19
- `COOLDOWN_MS` → js/debug/auto-tuner/at_consts.js:5
- `COOLING_STATES` → js/core/que-ops/qo_config.js:4
- `coolingState` → js/core/co_que-ops.js:67
- `coolOne` → js/core/maps/map-rule/mr_force-field.js:17
- `copy` → js/debug/de_panel-info.js:149 · js/debug/de_stats-export.js:86 · js/debug/export-config/ec_deliver.js:5
- `COPY_DIVE` → js/debug/ai/legend/wiki/lw_copy.js:9
- `CORE` → js/debug/maps/ai-recipes/rc_core.js:3
- `CORE_KEEP` → js/ui/maps/gui-mode/gm_groups.js:5
- `CORE_KEYS` → js/debug/de_benchmark.js:66
- `CORNER_BTN` → js/debug/selection-extras/se_metrics.js:9
- `costTable` → js/core/co_que-ops.js:26
- `count` → js/debug/ai/touch/tc_routes.js:39 · js/debug/de_knob-info.js:183 · js/debug/de_knob-manual.js:18 · js/debug/de_selection-vitals.js:38 · js/debug/knob-master/km_catalog.js:64 · js/debug/knob-master/km_pin.js:61 · js/debug/knob-master/km_probe.js:79 · js/debug/maps/ma_console-pages.js:16 · js/debug/maps/ma_graph-pages.js:37 · js/debug/maps/ma_panel-pages.js:26 · js/tuning/tu_tuning-layer.js:57 · js/ui/ui_update-feed.js:157
- `countOn` → js/debug/maps/ma_graph-pages.js:53 · js/debug/maps/ma_panel-pages.js:42
- `countPass` → js/debug/de_draw-call-counter.js:30
- `counts` → js/debug/de_check-list.js:54 · js/heat/he_burning-system.js:114
- `COVERAGE` → js/core/ms-probe/ms_coverage.js:5
- `coverage` → js/core/ms-probe/ms_coverage.js:7
- `COVERAGE_DIVE` → js/debug/ai/legend/wiki/lw_coverage.js:10
- `coveragePct` → js/physics/maps/static/ma_sun-grav-map.js:34
- `criticalBodies` → js/heat/he_burning-system.js:126
- `CSS` → js/debug/console-view/cv_util.js:11 · js/debug/de_stats-editor.js:18
- `ctrl` → js/debug/knob-master/km_select.js:56
- `ctx` → js/main/mn_dom.js:4
- `cur` → js/debug/de_stats.js:19
- `currentBucket` → js/debug/de_ops-ledger.js:85
- `currentKey` → js/core/co_render-pulse.js:155
- `cursorEl` → js/main/mn_dom.js:7
- `curve` → js/debug/ai/ai_curve.js:22
- `CURVE` → js/debug/ai/curve/cv_curve.js:9
- `CURVE_DIVE` → js/debug/ai/legend/wiki/lw_curve.js:10
- `cycle` → js/input/maps/static/ma_aims-profiles.js:76
- `cycleChart` → js/debug/stats-lab/sl_read.js:40
- `cycleDays` → js/debug/de_bench-schedule.js:43
- `cycleFrames` → js/debug/de_graph-bake.js:162
- `CycleMeter` → js/core/co_cycle-meter.js:5
- `cycleMode` → js/input/droplist/dl_core.js:75 · js/input/in_selection-tool.js:46 · js/input/maps/static/ma_aims-edge.js:43
- `cycleProfile` → js/input/in_aims.js:23
- `cycleRatio` → js/debug/router/dr_layout.js:78
- `cycleRefreshRate` → js/debug/panel/pn_refresh.js:4
- `cycles` → js/rendering/re_partial.js:101
- `cycleSpread` → js/paint/pt_painting-state.js:42
- `D_FADE_MS` → js/ui/ui_update-feed.js:19
- `D_FONT_PX` → js/ui/ui_update-feed.js:16
- `D_HOLD_MS` → js/ui/ui_update-feed.js:18
- `D_SLIDE_MS` → js/ui/ui_update-feed.js:17
- `D_STACK_MAX` → js/ui/ui_update-feed.js:15
- `damage` → js/entities/noon-titan/nt_hurt.js:29
- `damping` → js/physics/ph_tick.js:61
- `DATA` → js/debug/panel/pn_data.js:7 · js/rendering/debug-renderer/dg_data.js:11
- `data` → js/debug/profile/pr_store.js:24 · js/debug/router/dr_data.js:22
- `date` → js/debug/history/hi_store.js:116
- `DAY` → js/debug/de_bench-schedule.js:5 · js/debug/history/hi_store.js:8
- `dayNight` → js/ui/maps/gui-editor/ge_shell.js:106
- `days` → js/core/co_scale.js:62
- `deadline` → js/core/que-ops/qo_config.js:20
- `DEBUG` → js/input/maps/static/aims/am_debug.js:7
- `DEBUG_STATE` → js/debug/de_state.js:4
- `debugDraw` → js/heat/maps/dynamic/ma_burn-map.js:99 · js/input/in_aims.js:60 · js/input/maps/static/aims/am_debug.js:10
- `debugInfo` → js/core/co_atlas-ledger.js:60 · js/core/co_mem-probe.js:230 · js/core/co_post-buffer.js:261 · js/core/co_render-pulse.js:306 · js/core/co_state-cache.js:112 · js/core/dormancy/dm_witness.js:53 · js/core/future-cache/fc_query.js:44 · js/core/governor/gv_screen.js:156 · js/core/governor/gv_trail.js:16 · js/core/governors/go_gui-governor.js:26 · js/core/governors/go_master-governor.js:53 · js/core/governors/go_resolution-governor.js:101 · js/core/render-pulse/rp_adapt.js:100 · js/core/render-pulse/rp_auto-m1.js:159 · js/core/render-pulse/rp_checkup.js:22 · js/core/render-pulse/rp_red.js:168 · js/debug/auto-tuner/at_reset.js:33 · js/debug/checks/ck_clip-probe.js:182 · js/debug/de_benchmark.js:509 · js/debug/de_fps-counter.js:102 · js/debug/de_fps-detail.js:140 · js/debug/de_map-overlays.js:34 · js/debug/de_stats.js:72 · js/debug/de_vsync-probe.js:246 · js/debug/export-config/ec_triggers.js:45 · js/debug/flow/fl_model.js:283 · js/debug/flow/fl_port.js:252 · js/debug/fps-piano/fp_port.js:198 · js/entities/noon-titan/nt_render.js:98 · js/input/maps/static/aims/am_debug.js:70 · js/rendering/effects/ef_body-glow-bake.js:159 · js/rendering/re_accumulator.js:295 · js/rendering/re_alpha-play.js:60 · js/rendering/re_cull.js:85 · js/rendering/re_partial.js:230 · js/rendering/re_sun-atlas.js:178 · js/rendering/re_sun-bake.js:105 · js/ui/maps/gui-editor/ge_shell.js:174 · js/ui/maps/gui-materializer/gm_shell.js:113 · js/ui/maps/gui-mode/gm_map.js:233 · js/ui/maps/ma_knob-list.js:124 · js/ui/maps/ma_page-contexts.js:316 · js/ui/ui_selection-focus.js:130 · js/ui/ui_update-feed.js:166 · js/ui/virtual/vs_port.js:153
- `debugPanels` → js/main/mn_frame-steps.js:119
- `debugpos` → js/ui/maps/gui-editor/ge_debugpos.js:5
- `DebugRenderer` → js/rendering/re_debug-renderer.js:29
- `DebugRouter` → js/debug/de_router.js:27
- `debugUpdateData` → js/main/mn_frame-steps.js:87
- `DECAL_COUNT` → js/rendering/effects/ef_ash-overlay.js:7
- `DECAY_MAX` → js/rendering/sun/su_tentacle-loop.js:12
- `DECAY_MIN` → js/rendering/sun/su_tentacle-loop.js:11
- `declare` → js/core/co_atlas-ledger.js:25 · js/core/co_gate.js:8 · js/core/co_mem-probe.js:134 · js/core/co_post-buffer.js:60 · js/core/maps/map-rule/mr_maprule.js:108 · js/main/mn_veil.js:47
- `declaredRadius` → js/core/dormancy/dm_geom.js:23
- `decodeKnobs` → js/debug/ai/bytes/by_codec.js:84
- `decodeTests` → js/debug/ai/bytes/by_codec.js:137
- `DEEP_DIVES` → js/debug/ai/legend/wiki/lw_index.js:150
- `def` → js/input/in_virtual-keyboard.js:107
- `DEF_H` → js/debug/de_panel-arrange.js:11
- `DEF_HORIZON` → js/core/dormancy/dm_geom.js:8
- `DEF_MARGIN` → js/core/dormancy/dm_geom.js:6
- `DEF_SUN_PAD` → js/core/dormancy/dm_geom.js:7
- `DEF_W` → js/debug/de_panel-arrange.js:10
- `DEFAULT_ACCENT` → js/debug/de_ink.js:27
- `DEFAULT_CONFIG` → js/core/que-ops/qo_config.js:5
- `DEFAULT_MAX_MS` → js/debug/ai/ai_util.js:25
- `defaultOf` → js/ui/maps/ma_page-contexts.js:216
- `DEFAULTS` → js/input/in_hotkey-map.js:8
- `defaultsAll` → js/ui/maps/gui-editor/ge_layout.js:221 · js/ui/maps/gui-editor/ge_shell.js:103
- `defaultSim` → js/debug/fps-piano/fp_temporal.js:28
- `defaultsPage` → js/ui/maps/gui-editor/ge_layout.js:140 · js/ui/maps/gui-editor/ge_shell.js:102
- `define` → js/core/governor/gv_gain.js:121
- `DeInk` → js/debug/de_ink.js:98
- `DELIVER` → js/debug/export-config/ec_deliver.js:3
- `delivered` → js/debug/piano/pi_input.js:61
- `delta` → js/debug/history/hi_store.js:67
- `DENSITY_RUNGS` → js/rendering/re_dot-atlas-renderer.js:30
- `deposit` → js/core/maps/map-rule/mr_renter.js:79
- `DEPOSIT` → js/physics/maps/dynamic/gravity-field/gf_deposit.js:6
- `deriveSpec` → js/debug/knob-master/km_catalog.js:46
- `descFor` → js/debug/de_panel-info.js:49
- `descKey` → js/debug/knob-master/km_page.js:163
- `describe` → js/core/co_event-schedule.js:63 · js/debug/stats-lab/sl_read.js:66
- `DESCRIPTIONS` → js/ui/maps/gui-mode/gm_descriptions.js:3
- `device` → js/debug/de_bench-schedule.js:59 · js/debug/de_stats-export.js:16 · js/debug/export-config/ec_report.js:62
- `DEVICE_KNOBS` → js/debug/ai/carry/cy_class.js:35
- `dial` → js/input/droplist/dl_camera.js:53 · js/input/droplist/dl_camera.js:59 · js/input/droplist/dl_camera.js:65 · js/input/droplist/dl_camera.js:79 · js/input/droplist/dl_debug.js:60 · js/input/droplist/dl_debug.js:68 · js/input/droplist/dl_system.js:130 · js/input/droplist/dl_system.js:136 · js/input/droplist/dl_system.js:142 · js/input/droplist/dl_system.js:148
- `dialed` → js/input/droplist/dl_camera.js:52 · js/input/droplist/dl_camera.js:58 · js/input/droplist/dl_camera.js:64 · js/input/droplist/dl_camera.js:78 · js/input/droplist/dl_debug.js:57 · js/input/droplist/dl_debug.js:65 · js/input/droplist/dl_system.js:129 · js/input/droplist/dl_system.js:135 · js/input/droplist/dl_system.js:141 · js/input/droplist/dl_system.js:147
- `dialedMode` → js/input/droplist/dl_core.js:104
- `dialMode` → js/input/droplist/dl_core.js:92
- `DIGITS` → js/input/in_virtual-keyboard.js:7
- `dimensions` → js/debug/de_ops-ledger.js:104
- `disable` → js/core/render-pulse/rp_adapt.js:48 · js/core/render-pulse/rp_auto-m1.js:81 · js/core/render-pulse/rp_red.js:84 · js/input/in_aims.js:48 · js/input/in_keyboard.js:158
- `dispatch` → js/input/droplist/dl_core.js:110 · js/input/in_hotkey-map.js:65
- `dispatchHotkey` → js/buttons/bu_button-registry.js:63
- `DIV_CHOICES` → js/debug/de_graph-bake.js:9
- `divide` → js/core/governor/gv_class.js:72
- `doAdopt` → js/debug/work-wheel/ww_knobs.js:39 · js/debug/work-wheel/ww_knobs.js:41
- `DOC_PAD` → js/debug/fps-piano/fp_const.js:122
- `dock` → js/debug/router/dr_dock.js:5
- `docMetrics` → js/debug/fps-piano/fp_layout.js:81
- `doLedger` → js/boot/bo_paster.js:209 · js/boot/bo_paster.js:210
- `done` → js/main/mn_veil.js:73
- `doNext` → js/debug/maps/ma_console-pages.js:65 · js/debug/maps/ma_console-pages.js:66 · js/debug/maps/ma_graph-pages.js:86 · js/debug/maps/ma_graph-pages.js:87 · js/debug/maps/ma_panel-pages.js:75 · js/debug/maps/ma_panel-pages.js:76
- `doPrev` → js/debug/maps/ma_console-pages.js:67 · js/debug/maps/ma_console-pages.js:68 · js/debug/maps/ma_graph-pages.js:88 · js/debug/maps/ma_graph-pages.js:89 · js/debug/maps/ma_panel-pages.js:77 · js/debug/maps/ma_panel-pages.js:78
- `doRepaste` → js/boot/bo_paster.js:212 · js/boot/bo_paster.js:213
- `Dormancy` → js/core/co_dormancy.js:22
- `dormancyTick` → js/main/mn_frame-steps.js:78
- `doRush` → js/boot/bo_paster.js:206 · js/boot/bo_paster.js:207
- `doStep` → js/boot/bo_paster.js:203 · js/boot/bo_paster.js:204
- `doSync` → js/debug/work-wheel/ww_knobs.js:43 · js/debug/work-wheel/ww_knobs.js:45
- `DotAtlas` → js/rendering/re_dot-atlas.js:15
- `dotAtlasMetrics` → js/core/ms-probe/ms_read.js:51
- `DotAtlasRenderer` → js/rendering/re_dot-atlas-renderer.js:44
- `DOUBLE_MS` → js/debug/knob-master/km_select.js:45
- `down` → js/debug/knob-master/km_input.js:57 · js/debug/piano/pi_input.js:86 · js/input/debug/id_down.js:16 · js/input/maps/static/aims/am_state.js:47
- `DOWN_MS` → js/core/governors/go_resolution-governor.js:11
- `download` → js/debug/de_stats-export.js:99 · js/debug/export-config/ec_deliver.js:47
- `dp` → js/debug/console-view/cv_slider.js:19
- `dpr` → js/input/debug/down/dn_knobs.js:51 · js/rendering/re_accumulator.js:287
- `dragEnd` → js/ui/light_tuning_layer.js:155
- `dragging` → js/debug/knob-master/km_input.js:96 · js/ui/light_tuning_layer.js:157
- `dragMove` → js/ui/light_tuning_layer.js:145
- `dragStart` → js/ui/light_tuning_layer.js:138
- `draw` → js/debug/de_panel-trail.js:86 · js/debug/de_stat-charts.js:141 · js/debug/knob-master/km_page.js:314 · js/debug/router/dr_draw.js:16 · js/debug/selection-extras/se_draw.js:29 · js/rendering/effects/ef_ash-overlay.js:87 · js/rendering/effects/ef_heat-sparkles.js:38 · js/rendering/effects/ef_nova.js:222 · js/rendering/re_dot-atlas-renderer.js:58 · js/rendering/re_dot-atlas.js:127 · js/ui/light_tuning_layer.js:81
- `DRAW` → js/debug/selection-extras/se_draw.js:10
- `DRAW_METHODS` → js/debug/de_draw-call-counter.js:81
- `drawAll` → js/debug/router/dr_draw.js:17 · js/tuning/tu_tuning-layer.js:34
- `DrawAll` → js/rendering/re_renderer.js:22
- `drawAmbient` → js/rendering/re_sun-bake.js:95
- `drawAura` → js/rendering/effects/ef_body-glow-bake.js:98
- `drawBoard` → js/debug/fps-piano/fp_board.js:37
- `drawBodies` → js/rendering/re_bodies.js:19
- `drawBody` → js/rendering/re_bodies.js:30
- `drawBurn` → js/rendering/effects/ef_body-glow-bake.js:63
- `DrawCallCounter` → js/debug/de_draw-call-counter.js:12
- `drawCharge` → js/ui/ui_overlays.js:73
- `drawColumns` → js/debug/de_stat-charts.js:47
- `drawDocument` → js/debug/fps-piano/fp_doc.js:158
- `drawFill` → js/rendering/effects/ef_body-glow-bake.js:134
- `drawFPS` → js/ui/ui_overlays.js:30
- `drawHalos` → js/rendering/re_sun-bake.js:88
- `drawHeader` → js/debug/fps-piano/fp_header.js:11
- `drawIntervals` → js/debug/de_vsync-probe.js:52
- `drawItems` → js/debug/fps-piano/fp_doc.js:31
- `drawLine` → js/debug/de_stat-charts.js:29
- `drawLoose` → js/rendering/re_particles.js:9
- `drawOrbitPreview` → js/ui/ui_overlays.js:120
- `drawOverlay` → js/heat/maps/dynamic/ma_burn-map.js:94 · js/physics/maps/dynamic/gravity-field/gf_overlay.js:7
- `drawPage` → js/debug/de_panel-info.js:107
- `drawPanels` → js/debug/fps-piano/fp_doc.js:106
- `drawPie` → js/debug/de_stat-charts.js:85
- `drawReader` → js/debug/fps-piano/fp_tabs.js:131
- `drawRoundedRect` → js/debug/controls/cn_metrics.js:21 · js/rendering/debug-renderer/dg_shell.js:10
- `drawRows` → js/debug/de_stat-charts.js:66
- `draws` → js/debug/ai/ai_world.js:149
- `drawSolarRays` → js/rendering/re_sun.js:239
- `drawSolarTentacles` → js/rendering/re_sun.js:190
- `drawSparkline` → js/debug/de_stats.js:83
- `drawSun` → js/rendering/re_sun.js:114
- `drawTabs` → js/debug/fps-piano/fp_tabs.js:53
- `drawTentacleFrame` → js/rendering/sun/su_tentacle-loop.js:56
- `drawVeil` → js/debug/de_graph-bake.js:125
- `drawWitness` → js/core/dormancy/dm_witness.js:11
- `drew` → js/debug/de_vsync-probe.js:42 · js/debug/piano/pi_texture.js:56
- `driftDeg` → js/debug/work-wheel/ww_knobs.js:29
- `driftF` → js/debug/work-wheel/ww_knobs.js:27
- `drop` → js/debug/measure/mx_pages.js:201 · js/ui/maps/gui-editor/ge_drop.js:12 · js/ui/ui_bake.js:44
- `DROPDOWN_H` → js/debug/controls/cn_metrics.js:13
- `DROPDOWN_ITEM_H` → js/debug/controls/cn_metrics.js:14
- `DropdownControl` → js/debug/controls/cn_dropdown.js:8
- `dropPct` → js/debug/piano/pi_input.js:116
- `dropped` → js/debug/knob-master/km_pin.js:57
- `due` → js/core/co_event-schedule.js:27
- `dueLine` → js/debug/de_bench-schedule.js:97
- `dump` → js/boot/bo_paster.js:215
- `duration` → js/debug/history/hi_store.js:119
- `dx` → js/ui/virtual/vs_model.js:51
- `dy` → js/ui/virtual/vs_model.js:52
- `dyn` → js/ui/virtual/vs_dynamics.js:25
- `EASE` → js/debug/de_panel-arrange.js:8
- `easeIn` → js/debug/fps-piano/fp_paint.js:45
- `easeOut` → js/debug/fps-piano/fp_paint.js:46
- `EDGE` → js/debug/selection-extras/se_metrics.js:7
- `EDGE_MARGIN_PCT` → js/input/maps/static/ma_aims-edge.js:4
- `effectiveHz` → js/core/governor/gv_screen.js:138
- `EffectsModule` → js/rendering/re_effects.js:22
- `EJECT_PASSES` → js/debug/de_panel-arrange.js:12
- `EMA_A` → js/core/governors/go_resolution-governor.js:14
- `EMBER_COLORS` → js/rendering/effects/ef_ash-overlay.js:11
- `emit` → js/debug/knob-master/km_pin.js:30 · js/debug/knob-master/km_select.js:51 · js/rendering/effects/ef_burning-particles.js:10
- `enable` → js/core/render-pulse/rp_adapt.js:38 · js/core/render-pulse/rp_auto-m1.js:70 · js/core/render-pulse/rp_red.js:63 · js/input/in_aims.js:42 · js/input/in_keyboard.js:147
- `enabled` → js/core/co_mem-probe.js:119 · js/core/governor/gv_cache.js:7 · js/core/governor/gv_trail.js:7 · js/core/governors/go_resolution-governor.js:38 · js/core/maps/map-rule/mr_body-fields.js:30 · js/core/maps/map-rule/mr_loose-fields.js:13 · js/debug/de_trajectory-preview.js:26 · js/input/in_aims.js:19 · js/input/in_keyboard.js:145 · js/physics/maps/dynamic/gravity-field/gf_state.js:64 · js/physics/maps/static/ma_sun-grav-map.js:31 · js/rendering/effects/ef_nova.js:37
- `encodeDelta` → js/debug/ai/bytes/by_codec.js:158
- `encodeKnobs` → js/debug/ai/bytes/by_codec.js:59
- `encodeTests` → js/debug/ai/bytes/by_codec.js:125
- `endFrame` → js/core/co_render-pulse.js:256 · js/debug/de_draw-call-counter.js:41 · js/debug/de_vsync-probe.js:95
- `endHold` → js/buttons/bu_button-registry.js:41
- `ENERGY_PER_HP` → js/entities/noon-titan/nt_consts.js:21
- `engineSources` → js/debug/stats-lab/sl_sources.js:13
- `enqueue` → js/boot/bo_paster.js:29
- `enqueued` → js/debug/de_ops-ledger.js:43
- `ensure` → js/debug/de_check-list.js:32 · js/debug/de_graph-bake.js:39 · js/debug/de_graph-bake.js:152 · js/debug/de_slider-atlas.js:191 · js/rendering/re_sun-bake.js:40
- `ensureDecals` → js/rendering/effects/ef_ash-overlay.js:52
- `ensureFromKnobs` → js/rendering/re_sun-atlas.js:93
- `ensureWindow` → js/debug/fps-piano/fp_state.js:124
- `enter` → js/input/droplist/dl_camera.js:54 · js/input/droplist/dl_camera.js:60 · js/input/droplist/dl_camera.js:66 · js/input/droplist/dl_camera.js:80 · js/input/droplist/dl_debug.js:61 · js/input/droplist/dl_debug.js:69 · js/input/droplist/dl_system.js:131 · js/input/droplist/dl_system.js:137 · js/input/droplist/dl_system.js:143 · js/input/droplist/dl_system.js:149
- `entries` → js/core/co_anim-ops.js:152
- `entryFor` → js/debug/ai/legend/lg_page.js:84
- `entryOf` → js/debug/knob-master/km_catalog.js:56
- `error` → js/ui/ui_update-feed.js:117
- `esc` → js/debug/de_status-badges.js:30
- `estimate` → js/core/co_mem-probe.js:65
- `estimateParticleCount` → js/physics/ph_creation.js:49
- `even` → js/core/render-pulse/rp_red.js:58
- `evenRates` → js/debug/piano/pi_core.js:89
- `EventSchedule` → js/core/co_event-schedule.js:7
- `everyNth` → js/core/co_render-pulse.js:148
- `ex` → js/input/maps/static/aims/am_state.js:38
- `executeAction` → js/debug/fps-piano/fp_actions.js:32
- `expandAll` → js/debug/router/dr_layout.js:88
- `EXPECT_KEYS` → js/debug/ai/ai_fidelity.js:11
- `expired` → js/debug/de_ops-ledger.js:46
- `explain` → js/debug/flow/fl_model.js:268
- `explode` → js/core/maps/map-rule/mr_nova-fields.js:16
- `export` → js/core/co_prefs-store.js:191
- `EXPORT_DIVE` → js/debug/ai/legend/wiki/lw_export.js:10
- `exportAnchored` → js/core/ms-probe/ms_anchor.js:25
- `exportBlock` → js/debug/de_bench-schedule.js:133
- `exportBundle` → js/debug/profile/pr_prefs.js:80
- `ExportConfig` → js/debug/de_export-config.js:21
- `exportLayouts` → js/ui/maps/gui-editor/ge_shell.js:104
- `extrasStage` → js/input/debug/down/dn_extras.js:7
- `ey` → js/input/maps/static/aims/am_state.js:39
- `EYE_SIZE` → js/debug/selection-extras/se_metrics.js:5
- `F` → js/main/mn_state.js:5
- `face` → js/debug/de_status-badges.js:44 · js/debug/de_status-badges.js:135 · js/input/droplist/dl_keys.js:25 · js/input/droplist/dl_render-path.js:28 · js/input/droplist/dl_system.js:245 · js/input/droplist/dl_system.js:254
- `FACE_CONSOLE` → js/debug/router/dr_faces.js:39
- `FACE_GUIEDIT` → js/debug/router/dr_faces.js:41
- `FACE_KNOBS` → js/debug/router/dr_faces.js:40
- `FACE_PANELS` → js/debug/router/dr_faces.js:38
- `FACE_STATS` → js/debug/router/dr_faces.js:42
- `faceFromFlags` → js/debug/router/dr_faces.js:82
- `faceOfPage` → js/debug/router/dr_faces.js:66
- `FACES` → js/debug/router/dr_faces.js:57
- `faces` → js/debug/router/dr_faces.js:89
- `facets` → js/debug/history/hi_store.js:127
- `FACT_LABEL` → js/debug/de_ai-plan.js:33
- `factor` → js/core/governor/gv_gain.js:146
- `factoryReset` → js/debug/auto-tuner/at_reset.js:10
- `FADE_MS` → js/ui/maps/gui-materializer/gm_tick.js:15
- `fadeAlpha` → js/debug/fps-piano/fp_paint.js:48
- `fadeMs` → js/ui/ui_update-feed.js:28
- `failed` → js/debug/de_ops-ledger.js:49 · js/debug/de_status-badges.js:40
- `failsafe` → js/ui/maps/gui-materializer/gm_shell.js:54
- `FALLBACK` → js/debug/de_panel-info.js:8
- `FALLBACK_GAP` → js/debug/de_master-slider-renderer.js:8
- `FAMILIES` → js/rendering/re_sun-atlas.js:18
- `familyBottom` → js/ui/ui_canvas-satellites.js:163
- `FAN_CLEARANCE_FALLBACK` → js/debug/de_master-slider-renderer.js:10
- `feed` → js/debug/ai/split/sp_view.js:73
- `FEEDBACK_FLOOR` → js/rendering/re_accumulator.js:11
- `feedChaos` → js/core/governor/gv_physics.js:15 · js/core/governor/gv_render.js:16
- `feedRow` → js/debug/ai/split/sp_feed.js:24
- `FENCE_MULT` → js/entities/noon-titan/nt_consts.js:14
- `fidelity` → js/debug/ai/ai_fidelity.js:28
- `FIDELITY_DIVE` → js/debug/ai/legend/wiki/lw_fidelity.js:9
- `FieldGrid` → js/core/maps/ma_field-grid.js:4
- `fifo` → js/core/que-ops/qo_config.js:18
- `FILE_URL` → js/debug/de_benchmark.js:16
- `fill` → js/rendering/re_partial.js:109
- `FILL` → js/ui/maps/menubar/mb_fill.js:3
- `FILL_CACHE_MAX` → js/rendering/effects/ef_body-glow-bake.js:15
- `FILL_EXT` → js/rendering/effects/ef_body-glow-bake.js:14
- `FILL_PX` → js/rendering/effects/ef_body-glow-bake.js:13
- `FILL_ROW_H` → js/debug/fps-piano/fp_const.js:149
- `FILLER` → js/debug/checks/ck_clip-probe.js:27
- `fillGeom` → js/debug/fps-piano/fp_rects.js:82
- `fillMax` → js/rendering/re_partial.js:104
- `fillRects` → js/debug/fps-piano/fp_rects.js:125
- `fillRowY` → js/debug/fps-piano/fp_const.js:172
- `fillView` → js/ui/maps/gui-editor/ge_widgets.js:127
- `FINISH_STEPS` → js/main/mn_boot.js:68
- `fire` → js/core/co_event-schedule.js:41 · js/input/maps/static/aims/am_state.js:43
- `FIRE_EVERY_MS` → js/entities/noon-titan/nt_consts.js:12
- `fireTap` → js/ui/ui_canvas-satellites.js:183
- `firing` → js/core/co_event-schedule.js:35
- `fit` → js/debug/selection-extras/se_state.js:14 · js/ui/maps/gui-editor/ge_fit.js:5
- `FIT_MARGIN` → js/input/in_ui.js:15
- `fitInfo` → js/core/co_que-ops.js:36
- `fitsBeat` → js/core/co_mem-probe.js:222
- `flares` → js/rendering/sun/su_knobs.js:14
- `FLASH` → js/rendering/effects-module/em_flash.js:8
- `flash` → js/ui/maps/gui-mode/gm_map.js:39
- `flip` → js/rendering/re_accumulator.js:235
- `floor` → js/core/governors/go_resolution-governor.js:39 · js/debug/ai/ai_ops.js:126
- `FLOOR` → js/debug/ai/curve/cv_floor.js:6
- `FLOOR_DIVE` → js/debug/ai/legend/wiki/lw_floor.js:10
- `FLOOR_FPS` → js/debug/de_benchmark.js:37
- `flow` → js/debug/ai/ai_flow.js:20
- `FLOW_DIVE` → js/debug/ai/legend/wiki/lw_flow.js:9
- `FLOW_HZ` → js/debug/flow/fl_port.js:38
- `FlowModel` → js/debug/flow/fl_model.js:281
- `FlowPort` → js/debug/flow/fl_port.js:45
- `flush` → js/core/co_que-ops.js:61 · js/debug/de_memos.js:88
- `flushIfDirty` → js/input/maps/static/aims/am_map.js:47
- `fmtDelta` → js/debug/de_fps-detail.js:83
- `fn` → js/debug/de_graph-bake.js:83 · js/input/droplist/dl_camera.js:18 · js/input/droplist/dl_camera.js:29 · js/input/droplist/dl_camera.js:46 · js/input/droplist/dl_camera.js:88 · js/input/droplist/dl_core.js:34 · js/input/droplist/dl_debug.js:41 · js/input/droplist/dl_keys.js:28 · js/input/droplist/dl_painting.js:14 · js/input/droplist/dl_render-path.js:30 · js/input/droplist/dl_stats.js:15 · js/input/droplist/dl_stats.js:30 · js/input/droplist/dl_stats.js:38 · js/input/droplist/dl_stats.js:62 · js/input/droplist/dl_stats.js:69 · js/input/droplist/dl_stats.js:79 · js/input/droplist/dl_stats.js:96 · js/input/droplist/dl_stats.js:108 · js/input/droplist/dl_stats.js:120 · js/input/droplist/dl_stats.js:129 · js/input/droplist/dl_stats.js:139 · js/input/droplist/dl_stats.js:146 · js/input/droplist/dl_system.js:50 · js/input/droplist/dl_system.js:66 · js/input/droplist/dl_system.js:80 · js/input/droplist/dl_system.js:99 · js/input/droplist/dl_system.js:123 · js/input/droplist/dl_system.js:237 · js/input/droplist/dl_system.js:247 · js/input/droplist/dl_system.js:256 · js/input/droplist/dl_system.js:269 · js/physics/ph_creation.js:13 · js/physics/ph_creation.js:25 · js/physics/ph_creation.js:142 · js/physics/ph_creation.js:189 · js/physics/ph_creation.js:214 · js/physics/tick/pt_coast.js:50 · js/physics/tick/pt_split.js:36 · js/rendering/effects/ef_nova.js:157
- `FONT` → js/debug/knob-master/km_page.js:89
- `FONT_KEY` → js/debug/de_panel-info.js:6
- `fontDelta` → js/debug/de_panel-info.js:162
- `fonter` → js/debug/fps-piano/fp_paint.js:35
- `fontPx` → js/ui/ui_update-feed.js:25
- `FOOT` → js/debug/ai/carry/cy_chunk.js:17
- `forBody` → js/core/co_event-schedule.js:53
- `ForceField` → js/core/maps/map-rule/mr_force-field.js:8
- `forget` → js/core/co_post-buffer.js:84
- `fps` → js/boot/bo_paster.js:189 · js/core/co_que-ops.js:66
- `FpsCounter` → js/debug/de_fps-counter.js:7
- `FpsDetail` → js/debug/de_fps-detail.js:88
- `fpsDetailEl` → js/main/mn_dom.js:6
- `fpsEl` → js/main/mn_dom.js:5
- `FpsPiano` → js/debug/fps-piano/fp_piano.js:46
- `frac` → js/debug/knob-master/km_master.js:206 · js/debug/knob-master/km_page.js:123
- `fractionLabel` → js/core/governor/gv_input.js:30 · js/core/governor/gv_physics.js:54 · js/core/governor/gv_render.js:45
- `fracToGain` → js/debug/knob-master/km_master.js:73
- `frame` → js/core/co_cycle-meter.js:20 · js/debug/ai/ai_frame.js:11 · js/debug/piano/pi_physics.js:57
- `FRAME_CHOICES` → js/debug/de_graph-bake.js:8
- `FRAME_DIVE` → js/debug/ai/legend/wiki/lw_frame.js:10
- `frameBodies` → js/camera/ca_camera.js:45
- `frameBudget` → js/core/co_que-ops.js:51
- `frameCamera` → js/main/mn_frame-steps.js:79
- `frameElapsed` → js/core/co_que-ops.js:52
- `frameExportSample` → js/main/mn_frame-steps.js:161
- `frameGovernors` → js/main/mn_frame-steps.js:54
- `frameIndex` → js/debug/de_graph-bake.js:105 · js/debug/de_slider-atlas.js:96 · js/debug/de_slider-atlas.js:138 · js/debug/de_slider-atlas.js:178
- `frameInput` → js/main/mn_frame-steps.js:83
- `frameMs` → js/boot/bo_paster.js:188
- `frameOffsetY` → js/debug/de_slider-atlas.js:95
- `frameOpsLedger` → js/main/mn_frame-steps.js:47
- `frameResetAll` → js/main/mn_frame-steps.js:48
- `FRAMES` → js/debug/ai/grow/gr_search.js:10 · js/debug/de_slider-atlas.js:9 · js/rendering/re_noise-mask.js:75
- `frames` → js/debug/de_ops-ledger.js:105 · js/debug/export-config/ec_capture.js:95
- `frameSelection` → js/main/mn_frame-steps.js:84
- `frameSelectionExtras` → js/main/mn_frame-steps.js:85
- `frameSelectionSync` → js/main/mn_frame-steps.js:86
- `frameSkip` → js/core/governor/gv_input.js:14 · js/core/governor/gv_physics.js:38 · js/core/governor/gv_render.js:29
- `frameSrc` → js/debug/de_slider-atlas.js:137 · js/debug/de_slider-atlas.js:177
- `framesToFull` → js/rendering/re_alpha-play.js:45
- `FreePages` → js/ui/maps/ma_page-contexts.js:293
- `freeSpan` → js/debug/fps-piano/fp_state.js:85
- `freeze` → js/core/governor/gv_screen.js:128
- `from` → js/debug/ai/legend/wiki/lw_bytes.js:47
- `frontierTick` → js/core/future-cache/fc_query.js:14
- `frontR2` → js/physics/maps/dynamic/gravity-field/gf_gather.js:38
- `full` → js/debug/export-config/ec_report.js:95
- `FutureCache` → js/core/co_future-cache.js:25
- `Gain` → js/core/governor/gv_gain.js:112
- `gain` → js/core/governor/gv_gain.js:129 · js/debug/knob-master/km_master.js:199
- `gainToFrac` → js/debug/knob-master/km_master.js:67
- `GAP` → js/debug/de_sat-blobs.js:7 · js/debug/selection-extras/se_metrics.js:3 · js/ui/light_tuning_layer.js:41
- `GAP_DIVE` → js/debug/ai/legend/wiki/lw_gap.js:9
- `Gate` → js/core/co_gate.js:6
- `gate` → js/debug/de_ai-plan.js:82
- `GATHER` → js/physics/maps/dynamic/gravity-field/gf_gather.js:6
- `gatherNear` → js/physics/maps/dynamic/gravity-field/gf_gather.js:40
- `generateRandom` → js/core/co_color-palette.js:78
- `geometryWarnings` → js/core/co_scale.js:127
- `get` → js/buttons/bu_button-registry.js:79 · js/core/governor/gv_overrides.js:154 · js/core/governor/gv_promote.js:60 · js/core/governor/gv_registry.js:37 · js/core/governor/gv_registry.js:73 · js/core/governor/gv_registry.js:81 · js/core/maps/map-rule/mr_maprule.js:115 · js/debug/de_draw-call-counter.js:108 · js/debug/de_knob-info.js:177 · js/debug/de_knob-manual.js:12 · js/debug/de_memos.js:76 · js/debug/knob-master/km_catalog.js:110 · js/heat/maps/dynamic/ma_burn-map.js:35 · js/input/droplist/dl_core.js:39 · js/ui/maps/ma_knob-list.js:19
- `getBodyHeat` → js/heat/he_burning-system.js:10
- `getBounds` → js/debug/controls/cn_button.js:58 · js/debug/controls/cn_checkbox.js:51 · js/debug/controls/cn_color.js:91 · js/debug/controls/cn_dropdown.js:95 · js/debug/controls/cn_knob.js:58 · js/debug/controls/cn_renderer.js:43 · js/debug/controls/cn_reset-button.js:44 · js/debug/controls/cn_slider.js:70 · js/debug/controls/cn_wide-button.js:73 · js/debug/panel-master/pm_hit.js:93
- `getBurnColor` → js/heat/he_burning-system.js:26
- `getData` → js/debug/panel/pn_data.js:8
- `getDebugInfo` → js/core/co_que-ops.js:57 · js/debug/de_check-list.js:296 · js/debug/de_ghost-view.js:83 · js/debug/de_ops-ledger.js:107
- `getEmissionRate` → js/heat/he_burning-system.js:45
- `getImage` → js/debug/de_panel-snap-guides.js:88
- `getInterpolationData` → js/core/co_state-cache.js:84
- `getMeltTarget` → js/heat/he_burning-system.js:50
- `getOrbitalPeriod` → js/ui/ui_overlays.js:102
- `getOrbitalSpeed` → js/ui/ui_overlays.js:98
- `getPalette` → js/core/co_color-palette.js:57
- `getPaletteHex` → js/core/co_color-palette.js:73
- `getPathPoints` → js/debug/de_trajectory-preview.js:119
- `getPausedBodies` → js/core/governors/go_tween-governor.js:37
- `getPlanetRadius` → js/core/co_math.js:44
- `getRecentBodies` → js/core/co_state-cache.js:96
- `getRect` → js/ui/ui_canvas-satellites.js:156
- `getSafeProfile` → js/config/cf_config-index.js:50
- `getSolarColors` → js/rendering/re_sun.js:22
- `getSpawnVelocity` → js/ui/ui_overlays.js:107
- `getStat` → js/ui/maps/ma_knob-list.js:23
- `GG_BIND_KEY` → js/debug/de_button-rebind.js:5
- `ggHash` → js/debug/ai/carry/cy_chunk.js:4
- `ggSeal` → js/debug/ai/carry/cy_post.js:46
- `ggZip` → js/debug/ai/carry/cy_post.js:35
- `ghostScale` → js/core/maps/map-rule/mr_force-field.js:30
- `GhostView` → js/debug/de_ghost-view.js:10
- `globalMasterStage` → js/input/debug/down/dn_global.js:18
- `glow` → js/rendering/sun/su_knobs.js:11
- `glowDepth` → js/core/governor/gv_trail.js:8
- `glowFade` → js/core/governor/gv_trail.js:9
- `godRays` → js/rendering/sun/su_knobs.js:15
- `GONE_KEYS` → js/debug/ai/ai_fidelity.js:23
- `goto` → js/debug/maps/ma_console-pages.js:49 · js/debug/maps/ma_graph-pages.js:70 · js/debug/maps/ma_panel-pages.js:59
- `gotoPage` → js/debug/router/dr_modes.js:110 · js/ui/maps/gui-editor/ge_shell.js:153
- `Governor` → js/core/governor/gv_class.js:6
- `governor` → js/ui/maps/ma_knob-list.js:100
- `GovernorProfiles` → js/core/governors/go_governor-profiles.js:41
- `GovernorRegistry` → js/core/governor/gv_registry.js:32
- `GRAPH_EXTRA` → js/debug/maps/ma_graph-pages.js:23
- `GRAPH_PAGES` → js/debug/maps/ma_graph-pages.js:24
- `GraphBake` → js/debug/de_graph-bake.js:146
- `graphData` → js/debug/de_graph-panel.js:42
- `GraphPages` → js/debug/maps/ma_graph-pages.js:29
- `GraphPanel` → js/debug/de_graph-panel.js:10
- `gravityAt` → js/core/co_scale.js:66
- `GravityField` → js/physics/maps/dynamic/ma_gravity-field.js:25
- `gravityPathMix` → js/physics/tick/pt_gravity.js:27
- `gravSlider` → js/main/mn_dom.js:11
- `gravVal` → js/main/mn_dom.js:12
- `GREY_FILL` → js/ui/ui_update-pop.js:4
- `GREY_GLOW` → js/ui/ui_update-pop.js:6
- `GREY_STROKE` → js/ui/ui_update-pop.js:5
- `grid` → js/debug/ai/ai_ops.js:125 · js/heat/maps/dynamic/ma_burn-map.js:24 · js/physics/maps/dynamic/gravity-field/gf_state.js:36 · js/ui/maps/gui-editor/ge_grid.js:7
- `GRID_COLOR` → js/debug/de_panel-snap-guides.js:14
- `GRIDS` → js/rendering/re_noise-mask.js:76
- `gridSize` → js/debug/de_panel-arrange.js:34 · js/heat/maps/dynamic/ma_burn-map.js:23
- `GRIP` → js/input/debug/down/dn_master.js:8
- `GROUP_GAP` → js/ui/maps/ma_panel-port.js:11
- `GROUP_PREFIX` → js/debug/knob-master/km_master.js:49
- `GROUPERS` → js/debug/ai/history/hs_panel.js:25
- `groups` → js/core/governor/gv_gain.js:126
- `groupSources` → js/debug/stats-lab/sl_sources.js:17
- `grow` → js/debug/ai/ai_grow.js:11
- `GROW_BUDGET_MS` → js/debug/ai/grow/gr_plan.js:12
- `GROW_DIVE` → js/debug/ai/legend/wiki/lw_grow.js:11
- `GROW_HARD_MS` → js/debug/ai/grow/gr_plan.js:13
- `GROW_PROFILES` → js/debug/ai/grow/gr_plan.js:29
- `GROW_SEARCH` → js/debug/ai/grow/gr_search.js:13
- `growParse` → js/debug/ai/grow/gr_plan.js:122
- `growVisualKnobs` → js/debug/ai/grow/gr_plan.js:167
- `gui` → js/debug/ai/ai_gui.js:11
- `GUI_GAP` → js/debug/fps-piano/fp_state.js:70
- `guiBand` → js/ui/maps/gui-editor/ge_band.js:32
- `GUIDE_COLOR_HIT` → js/debug/de_panel-snap-guides.js:13
- `GuiEditor` → js/ui/maps/ma_html-gui-editor.js:31
- `GuiGovernor` → js/core/governors/go_gui-governor.js:7
- `GuiMaterializer` → js/ui/maps/ma_gui-materializer.js:23
- `GuiMenubar` → js/ui/maps/ma_gui-menubar.js:26
- `GuiModeMap` → js/ui/maps/ma_html-gui-mode.js:6
- `guiScale` → js/main/mn_viewport.js:25
- `h` → js/core/co_color-palette.js:83 · js/ui/maps/gui-editor/ge_io.js:19
- `H` → js/debug/de_slider-atlas.js:12
- `halos` → js/rendering/sun/su_knobs.js:13
- `handleCancel` → js/input/in_buttons.js:44
- `handleDown` → js/debug/de_button-rebind.js:175 · js/debug/fps-piano/fp_input.js:23 · js/input/debug/id_down.js:17 · js/input/in_buttons.js:10 · js/input/in_camera.js:37 · js/input/in_config-menu.js:10 · js/input/in_planet.js:30 · js/input/in_selection-tool.js:62 · js/input/in_ui.js:181 · js/ui/ui_canvas-satellites.js:193
- `handleMove` → js/debug/fps-piano/fp_input.js:105 · js/input/debug/id_move.js:15 · js/input/in_camera.js:49 · js/input/in_planet.js:46 · js/input/in_selection-tool.js:96 · js/input/in_ui.js:194 · js/ui/ui_canvas-satellites.js:223
- `handlePointerDown` → js/debug/de_master-slider-renderer.js:165 · js/debug/panel/pn_pointer.js:6
- `handlePointerMove` → js/debug/de_master-slider-renderer.js:174 · js/debug/panel/pn_pointer.js:122
- `handlePointerUp` → js/debug/de_master-slider-renderer.js:183 · js/debug/panel/pn_pointer.js:188
- `handleUp` → js/debug/fps-piano/fp_input.js:142 · js/input/debug/id_up.js:15 · js/input/in_buttons.js:29 · js/input/in_camera.js:58 · js/input/in_planet.js:73 · js/input/in_selection-tool.js:118 · js/input/in_ui.js:206 · js/ui/ui_canvas-satellites.js:233
- `handleWheel` → js/input/in_camera.js:66
- `HARD_CAP` → js/core/future-cache/fc_util.js:14
- `HARD_CAP_AT` → js/physics/tick/pt_loose.js:14
- `has` → js/core/governor/gv_registry.js:40 · js/debug/de_knob-info.js:182 · js/debug/de_knob-manual.js:17 · js/debug/de_memos.js:78 · js/debug/knob-master/km_pin.js:59 · js/debug/knob-master/km_select.js:123
- `hasNext` → js/core/future-cache/fc_query.js:24
- `hasPlane` → js/core/maps/map-rule/mr_plane-fields.js:37
- `HEAD` → js/debug/ai/bytes/by_map.js:40 · js/debug/ai/carry/cy_chunk.js:16
- `HEAD_TOP` → js/debug/fps-piano/fp_const.js:226
- `HEADER_SLOP` → js/input/debug/down/dn_knobs.js:80
- `headerGeom` → js/debug/fps-piano/fp_rects.js:16
- `headerIcons` → js/debug/de_panel-style.js:64
- `headerRects` → js/debug/fps-piano/fp_rects.js:100
- `HEADLINE_DEFAULT` → js/debug/measure/mx_bake.js:27
- `headlineKey` → js/debug/measure/mx_bake.js:29
- `headroomPct` → js/core/co_render-pulse.js:232
- `headTurn` → js/rendering/re_noise-mask.js:191 · js/rendering/re_partial.js:183
- `healthy` → js/buttons/bu_button-registry.js:19
- `heatPct` → js/debug/de_selection-vitals.js:46
- `HeatSparkles` → js/rendering/effects/ef_heat-sparkles.js:7
- `held` → js/core/render-pulse/rp_red.js:60 · js/debug/piano/pi_input.js:132 · js/debug/piano/pi_physics.js:126 · js/debug/piano/pi_texture.js:108 · js/input/in_keyboard.js:17
- `HELD_KEY` → js/debug/selection-extras/se_metrics.js:14
- `heldKeys` → js/input/in_keyboard.js:143
- `heldMs` → js/input/in_keyboard.js:140
- `hello` → js/debug/ai/ai_hello.js:16
- `HELLO_DIVE` → js/debug/ai/legend/wiki/lw_hello.js:9
- `HELLO_RAW` → js/debug/ai/hello/he_raw.js:30
- `HELLO_SWEEP` → js/debug/ai/hello/he_sweep.js:18
- `help` → js/debug/ai/ai_help.js:6
- `HELP_DIVE` → js/debug/ai/legend/wiki/lw_help.js:9
- `hide` → js/debug/de_knob-master.js:91
- `hideDesc` → js/debug/knob-master/km_page.js:162
- `history` → js/debug/ai/ai_history.js:15 · js/ui/ui_update-feed.js:159
- `History` → js/debug/history/hi_store.js:22
- `HISTORY_DIVE` → js/debug/ai/legend/wiki/lw_history.js:9
- `historyInfo` → js/debug/export-config/ec_capture.js:124
- `hit` → js/debug/knob-master/km_page.js:301 · js/ui/light_tuning_layer.js:123
- `HIT` → js/debug/panel-master/pm_hit.js:6 · js/debug/panel/pn_hit.js:8
- `HIT_COOLDOWN_MS` → js/entities/noon-titan/nt_consts.js:23
- `hitButton` → js/debug/fps-piano/fp_rects.js:204
- `hitHeader` → js/debug/knob-master/km_page.js:239
- `hitMaster` → js/debug/knob-master/km_page.js:261
- `hitRateLabel` → js/core/future-cache/fc_query.js:28
- `hitRect` → js/debug/fps-piano/fp_rects.js:195
- `hitsMissesLabel` → js/core/future-cache/fc_query.js:40
- `hitTest` → js/debug/controls/cn_button.js:47 · js/debug/controls/cn_checkbox.js:43 · js/debug/controls/cn_color.js:65 · js/debug/controls/cn_dropdown.js:75 · js/debug/controls/cn_knob.js:48 · js/debug/controls/cn_renderer.js:29 · js/debug/controls/cn_reset-button.js:36 · js/debug/controls/cn_slider.js:50 · js/debug/controls/cn_wide-button.js:57 · js/debug/de_master-slider-renderer.js:154 · js/debug/de_panel-info.js:138 · js/debug/panel-master/pm_hit.js:7 · js/debug/panel/pn_hit.js:9 · js/debug/selection-extras/se_layout.js:42
- `hold` → js/input/droplist/dl_render-path.js:32 · js/input/droplist/dl_system.js:246 · js/input/droplist/dl_system.js:255
- `HOLD_EAGER_BYTES` → js/rendering/re_dot-atlas.js:13
- `HOLD_MAX` → js/ui/ui_update-pop.js:12
- `HOLD_MS` → js/core/governors/go_resolution-governor.js:13 · js/input/maps/static/aims/am_state.js:15 · js/ui/ui_canvas-satellites.js:14 · js/ui/ui_update-pop.js:10
- `HOLD_PER_CHAR` → js/ui/ui_update-pop.js:11
- `HOLD_RATIO` → js/rendering/re_dot-atlas.js:10
- `holdMs` → js/ui/ui_update-feed.js:27
- `holdPct` → js/rendering/re_dot-atlas.js:29
- `holds` → js/rendering/re_dot-atlas.js:28
- `HOLE_CORE` → js/ui/ui_selection-focus.js:12
- `HOLE_MIN` → js/ui/ui_selection-focus.js:11
- `HOLE_MUL` → js/ui/ui_selection-focus.js:10
- `horizontal` → js/debug/de_slider-atlas.js:208
- `hosted` → js/debug/flow/fl_port.js:81 · js/debug/fps-piano/fp_port.js:82 · js/debug/work-wheel/ww_life.js:100 · js/ui/maps/ma_panel-port.js:52 · js/ui/virtual/vs_port.js:73
- `hostTap` → js/debug/work-wheel/ww_input.js:43
- `hot` → js/core/maps/map-rule/mr_force-field.js:16
- `HOT_PAL` → js/rendering/effects/ef_nova.js:11
- `hotBodies` → js/heat/he_burning-system.js:125
- `hotkeyFor` → js/input/in_virtual-keyboard.js:98
- `HotkeyMap` → js/input/in_hotkey-map.js:22
- `HOTKEYS` → js/ui/maps/menubar/mb_hotkeys.js:3
- `HOUR_DIVE` → js/debug/ai/legend/wiki/lw_hour.js:10
- `HOUR_MS` → js/ui/ui_session-clock.js:5
- `HP_MAX` → js/entities/noon-titan/nt_consts.js:16
- `HS_PANEL` → js/debug/ai/history/hs_panel.js:32
- `hslToHex` → js/core/co_color-palette.js:61
- `HUES` → js/debug/de_map-overlays.js:8
- `HURT` → js/entities/noon-titan/nt_hurt.js:6
- `hypot` → js/core/co_math.js:8
- `hz` → js/core/co_render-pulse.js:50 · js/core/governor/gv_screen.js:131 · js/core/render-pulse/rp_checkup.js:12
- `HZ_MAX` → js/debug/ai/touch/tc_probe.js:33
- `HZ_MIN` → js/debug/ai/touch/tc_probe.js:32
- `HZ_MULTIPLIERS` → js/core/co_render-pulse.js:7
- `HZ_ROW_H` → js/debug/fps-piano/fp_const.js:114
- `hzMode` → js/core/co_render-pulse.js:313
- `hzToT` → js/debug/fps-piano/fp_screen.js:103
- `icon` → js/input/in_selection-tool.js:32
- `ID` → js/debug/measure/mx_board.js:7
- `idFor` → js/input/in_hotkey-map.js:44
- `idle` → js/core/governor/gv_class.js:85
- `ids` → js/input/in_virtual-keyboard.js:106
- `IMPACT_MS` → js/entities/noon-titan/nt_consts.js:25
- `ImpactField` → js/core/maps/map-rule/mr_impact-field.js:7
- `implant` → js/core/maps/map-rule/mr_force-field.js:19
- `import` → js/core/co_prefs-store.js:201
- `importBundle` → js/debug/profile/pr_prefs.js:96
- `importLayouts` → js/ui/maps/gui-editor/ge_shell.js:105
- `InAims` → js/input/in_aims.js:17
- `InButtons` → js/input/in_buttons.js:6
- `InCamera` → js/input/in_camera.js:7
- `InConfigMenu` → js/input/in_config-menu.js:5
- `InDebug` → js/input/in_debug.js:23
- `index` → js/core/co_anim-ops.js:127 · js/core/maps/ma_field-grid.js:43 · js/debug/maps/ma_console-pages.js:13 · js/debug/maps/ma_console-pages.js:14 · js/debug/maps/ma_graph-pages.js:34 · js/debug/maps/ma_graph-pages.js:35 · js/debug/maps/ma_panel-pages.js:23 · js/debug/maps/ma_panel-pages.js:24 · js/debug/measure/mx_pages.js:183 · js/rendering/re_partial.js:100
- `indices` → js/rendering/re_partial.js:137
- `InDroplist` → js/input/droplist/dl_core.js:17
- `INF_W` → js/debug/fps-piano/fp_const.js:100
- `info` → js/debug/de_benchmark.js:497
- `INFO` → js/debug/fps-piano/fp_doc.js:14
- `init` → js/camera/ca_camera.js:12 · js/core/co_prefs-store.js:280 · js/debug/console-view/cv_shell.js:24 · js/debug/de_panel-info.js:17 · js/debug/de_status-badges.js:111 · js/debug/router/dr_shell.js:100 · js/input/debug/id_state.js:76 · js/input/in_aims.js:35 · js/input/in_camera.js:10 · js/input/in_config-menu.js:6 · js/input/in_planet.js:24 · js/input/in_ui.js:19 · js/input/input/ii_module.js:53 · js/main.js:22 · js/main/mn_boot.js:70 · js/paint/pt_painting-button.js:9 · js/rendering/effects/ef_ash-overlay.js:28 · js/rendering/effects/ef_heat-sparkles.js:11 · js/rendering/re_accumulator.js:42 · js/ui/maps/gui-editor/ge_shell.js:31 · js/ui/maps/gui-materializer/gm_shell.js:20 · js/ui/maps/gui-mode/gm_map.js:23 · js/ui/ui_config-menu.js:7 · js/ui/ui_selection-focus.js:21 · js/ui/ui_session-clock.js:19 · js/ui/ui_webview-warn.js:8 · js/ui/ui_zoom-enhancer.js:19
- `initBody` → js/rendering/re_dot-atlas-renderer.js:47
- `initCache` → js/rendering/re_dot-atlas.js:47
- `ink` → js/debug/ai/ai_ink.js:31
- `INK` → js/debug/fps-piano/fp_paint.js:13
- `INK_DIVE` → js/debug/ai/legend/wiki/lw_ink.js:10
- `InKeyboard` → js/input/in_keyboard.js:111
- `inkInfo` → js/debug/de_ink.js:94
- `InPlanet` → js/input/in_planet.js:17
- `input` → js/debug/work-wheel/ww_input.js:5
- `InputGov` → js/core/governor/gv_input.js:6
- `InputModule` → js/input/input/ii_module.js:52
- `InputPiano` → js/debug/piano/pi_input.js:43
- `InputState` → js/input/input/ii_state.js:3
- `INSET` → js/debug/selection-extras/se_metrics.js:8
- `inside` → js/input/debug/down/dn_selection.js:8
- `integrateBody` → js/physics/tick/pt_integrate.js:31
- `INTENT_DIVE` → js/debug/ai/legend/wiki/lw_intent.js:10
- `interBodyCollisions` → js/physics/ph_collisions.js:33
- `interpPct` → js/debug/piano/pi_texture.js:91
- `interval` → js/core/co_render-pulse.js:51
- `intervalMs` → js/core/co_mem-probe.js:125 · js/core/render-pulse/rp_checkup.js:14
- `InUI` → js/input/in_ui.js:17
- `invalidate` → js/core/co_event-schedule.js:47 · js/core/co_que-ops.js:73 · js/core/future-cache/fc_play.js:74 · js/debug/de_panel-snap-guides.js:148 · js/debug/de_panel-trail.js:160 · js/debug/fps-piano/fp_state.js:38
- `io` → js/ui/maps/gui-editor/ge_io.js:6
- `isActive` → js/debug/de_master-slider-renderer.js:30 · js/ui/ui_canvas-satellites.js:75 · js/ui/ui_canvas-satellites.js:78 · js/ui/ui_canvas-satellites.js:82 · js/ui/ui_canvas-satellites.js:85 · js/ui/ui_canvas-satellites.js:88 · js/ui/ui_canvas-satellites.js:91 · js/ui/ui_canvas-satellites.js:95 · js/ui/ui_canvas-satellites.js:98 · js/ui/ui_canvas-satellites.js:101 · js/ui/ui_canvas-satellites.js:104 · js/ui/ui_canvas-satellites.js:110 · js/ui/ui_canvas-satellites.js:114 · js/ui/ui_canvas-satellites.js:119
- `isAllowed` → js/paint/pt_painting-state.js:24
- `isAuto` → js/core/co_render-pulse.js:30 · js/debug/fps-piano/fp_screen.js:49
- `isBlockingPhysics` → js/paint/pt_painting-state.js:33
- `isBurntDead` → js/heat/he_burning-system.js:76
- `isCold` → js/core/dormancy/dm_state.js:14
- `isDefault` → js/debug/knob-master/km_catalog.js:135
- `isDirty` → js/core/governors/go_governor-profiles.js:68 · js/rendering/re_pixel-verse.js:23
- `isDone` → js/core/co_anim-ops.js:125
- `isDragging` → js/debug/de_master-slider-renderer.js:193
- `isDue` → js/debug/panel/pn_refresh.js:11
- `isEvenRate` → js/core/co_render-pulse.js:56
- `isFace` → js/debug/router/dr_faces.js:75
- `isHeld` → js/buttons/bu_button-registry.js:81 · js/input/in_keyboard.js:139
- `isKeyOn` → js/core/co_render-pulse.js:145
- `isManual` → js/core/governor/gv_overrides.js:177 · js/core/governor/gv_overrides.js:186 · js/debug/knob-master/km_catalog.js:130 · js/debug/panel/pn_summary.js:32 · js/ui/maps/ma_knob-list.js:111
- `isMixer` → js/debug/panel/pn_mixer.js:29
- `isOn` → js/core/render-pulse/rp_adapt.js:32 · js/core/render-pulse/rp_auto-m1.js:64 · js/core/render-pulse/rp_red.js:55 · js/debug/ai/split/sp_view.js:25 · js/debug/de_map-overlays.js:24 · js/debug/knob-master/km_probe.js:68 · js/input/in_virtual-keyboard.js:116 · js/rendering/re_alpha-play.js:39 · js/rendering/re_noise-mask.js:89 · js/rendering/re_partial.js:99 · js/ui/ui_canvas-satellites.js:105 · js/ui/ui_canvas-satellites.js:111 · js/ui/ui_canvas-satellites.js:115
- `isOpen` → js/debug/ai/legend/lg_view.js:37 · js/debug/de_button-rebind.js:86 · js/debug/de_check-list.js:60 · js/debug/de_tetris-fan.js:38 · js/debug/fps-piano/fp_piano.js:47 · js/debug/knob-master/km_page.js:176 · js/debug/knob-master/km_page.js:201 · js/ui/maps/ma_page-contexts.js:295 · js/ui/maps/menubar/mb_mount.js:240
- `isOpenFor` → js/debug/de_sat-blobs.js:25
- `isOverReal` → js/debug/fps-piano/fp_screen.js:68
- `isProbed` → js/input/in_key-health.js:70
- `isRaw` → js/debug/de_fps-detail.js:66
- `isReady` → js/core/co_post-buffer.js:100
- `isRemovable` → js/ui/maps/ma_page-contexts.js:223
- `isUncapped` → js/debug/fps-piano/fp_screen.js:59
- `isWarm` → js/core/co_anim-ops.js:129
- `isWebView` → js/debug/export-config/ec_deliver.js:41
- `ITEM_BYTES` → js/core/co_mem-probe.js:52
- `items` → js/debug/de_check-list.js:46
- `JITTER_GRACE` → js/debug/ai/ai_prime.js:25
- `jitterMs` → js/debug/ai/touch/tc_probe.js:40
- `Joystick` → js/input/maps/static/ma_aims-profiles.js:23
- `JS_DIVE` → js/debug/ai/legend/wiki/lw_js.js:10
- `JUDDER_EPS` → js/debug/ai/ai_prime.js:35
- `K` → js/ui/ui_update-feed.js:23 · js/ui/ui_update-pop.js:17
- `K_COLS` → js/ui/maps/gui-editor/ge_util.js:19
- `K_DEBUGPOS` → js/ui/maps/gui-editor/ge_util.js:18
- `K_LAYOUTS` → js/ui/maps/gui-editor/ge_util.js:17
- `KEEP_MARGIN` → js/debug/auto-tuner/at_consts.js:8
- `KEY` → js/core/co_prefs-store.js:7 · js/debug/de_bench-schedule.js:4 · js/debug/knob-master/km_pin.js:25 · js/debug/profile/pr_store.js:4 · js/ui/ui_session-clock.js:3
- `key` → js/debug/knob-master/km_input.js:97
- `KEY_CAP` → js/debug/fps-piano/fp_const.js:5
- `KEY_LABEL` → js/debug/fps-piano/fp_const.js:6
- `KEY_ORDER` → js/input/in_virtual-keyboard.js:78
- `KEY_ROWS` → js/input/in_virtual-keyboard.js:69
- `KEY_TMP` → js/core/co_prefs-store.js:8
- `keyFor` → js/input/in_hotkey-map.js:45
- `KEYFRAMES_CSS` → js/ui/maps/gui-mode/gm_keyframes.js:3
- `KeyHealth` → js/input/in_key-health.js:4
- `keyIsPainted` → js/debug/fps-piano/fp_temporal.js:167
- `keyReport` → js/debug/profile/pr_prefs.js:111
- `keys` → js/core/governors/go_governor-profiles.js:91
- `KEYS` → js/debug/de_trail-profiles.js:12 · js/input/in_virtual-keyboard.js:43
- `keysOn` → js/core/co_render-pulse.js:154 · js/core/render-pulse/rp_auto-m1.js:65 · js/core/render-pulse/rp_red.js:59
- `kg` → js/core/co_scale.js:60
- `KIND` → js/core/co_post-buffer.js:20
- `KINDS` → js/debug/ai/ai_profile.js:10
- `km` → js/core/co_scale.js:56
- `KM_DESC` → js/debug/knob-master/km_desc.js:23
- `KM_STRIP` → js/debug/knob-master/km_strip.js:25
- `KNOB` → js/debug/fps-piano/fp_screen.js:7
- `KNOB_CHIP_H` → js/debug/fps-piano/fp_const.js:116
- `KNOB_DIVE` → js/debug/ai/legend/wiki/lw_knob.js:10
- `KNOB_LABEL_H` → js/debug/fps-piano/fp_const.js:115
- `KNOB_MIN_W` → js/debug/fps-piano/fp_const.js:118
- `KNOB_PAD_RIGHT` → js/debug/panel-master/pm_metrics.js:11
- `KNOB_R` → js/debug/panel-master/pm_metrics.js:10
- `KNOB_ROW_GAP` → js/debug/fps-piano/fp_const.js:117
- `knobBlockH` → js/debug/fps-piano/fp_const.js:210
- `KnobCatalog` → js/debug/knob-master/km_catalog.js:61
- `knobCells` → js/debug/fps-piano/fp_rects.js:35
- `KnobControl` → js/debug/controls/cn_knob.js:9
- `knobDown` → js/input/debug/down/dn_master.js:23
- `knobFingerprint` → js/debug/ai/bytes/by_codec.js:35
- `knobGrid` → js/debug/fps-piano/fp_const.js:202
- `KnobInfo` → js/debug/de_knob-info.js:175
- `KnobInput` → js/debug/knob-master/km_input.js:48
- `KnobList` → js/ui/maps/ma_knob-list.js:14
- `KnobManual` → js/debug/de_knob-manual.js:11
- `KnobMaster` → js/debug/de_knob-master.js:71
- `KnobMasters` → js/debug/knob-master/km_master.js:99
- `KnobPage` → js/debug/knob-master/km_page.js:154
- `KnobPins` → js/debug/knob-master/km_pin.js:36
- `KnobProbe` → js/debug/knob-master/km_probe.js:64
- `knobR` → js/debug/controls/cn_metrics.js:12
- `knobs` → js/core/co_prefs-store.js:214 · js/debug/work-wheel/ww_knobs.js:4
- `KNOBS` → js/core/governor/gv_knobs.js:3
- `KNOBS_DIVE` → js/debug/ai/legend/wiki/lw_knobs.js:9
- `knobsCancel` → js/input/debug/down/dn_knobs.js:222
- `KnobSelect` → js/debug/knob-master/km_select.js:53
- `knobsMove` → js/input/debug/down/dn_knobs.js:158
- `knobsStage` → js/input/debug/down/dn_knobs.js:82
- `knobsUp` → js/input/debug/down/dn_knobs.js:202
- `knobtick` → js/ui/maps/gui-editor/ge_knobtick.js:8
- `label` → js/core/co_que-ops.js:93 · js/core/governor/gv_cache.js:36 · js/core/governor/gv_class.js:182 · js/core/governor/gv_input.js:40 · js/core/governor/gv_physics.js:68 · js/core/governor/gv_render.js:55 · js/core/governor/gv_screen.js:151 · js/core/governor/gv_trail.js:14 · js/core/governors/go_governor-profiles.js:81 · js/core/governors/go_gui-governor.js:24 · js/core/governors/go_master-governor.js:45 · js/core/render-pulse/rp_adapt.js:98 · js/core/render-pulse/rp_auto-m1.js:157 · js/core/render-pulse/rp_red.js:166 · js/debug/de_selection-vitals.js:40 · js/debug/knob-master/km_master.js:216 · js/debug/knob-master/km_probe.js:65 · js/input/droplist/dl_stats.js:37 · js/input/droplist/dl_stats.js:68 · js/input/droplist/dl_stats.js:78 · js/input/droplist/dl_stats.js:95 · js/input/droplist/dl_stats.js:107 · js/input/droplist/dl_stats.js:119 · js/input/in_virtual-keyboard.js:109
- `LABEL` → js/debug/ai/share/sh_tray.js:19
- `LABELS` → js/debug/knob-master/km_probe.js:42
- `ladder` → js/core/co_render-pulse.js:25
- `LADDER` → js/core/governors/go_resolution-governor.js:7 · js/debug/ai/ai_prime.js:49 · js/debug/checks/ck_clip-probe.js:15 · js/debug/work-wheel/ww_util.js:12
- `ladderHz` → js/core/co_render-pulse.js:36
- `LANE_IDS` → js/debug/flow/fl_model.js:108
- `laneInfo` → js/core/co_que-ops.js:17
- `laneOf` → js/debug/flow/fl_model.js:109
- `LANES` → js/debug/flow/fl_model.js:100
- `lap` → js/physics/tick/pt_phase.js:21
- `last` → js/core/co_mem-probe.js:213
- `lastCost` → js/boot/bo_paster.js:192
- `lastName` → js/boot/bo_paster.js:191
- `lastPaintedBeat` → js/core/co_render-pulse.js:84
- `lastSample` → js/core/render-pulse/rp_adapt.js:36 · js/core/render-pulse/rp_auto-m1.js:68
- `LATE_TOLERANCE` → js/debug/ai/ai_prime.js:29
- `lateRate` → js/core/co_post-buffer.js:225
- `latticeN` → js/core/maps/map-rule/mr_maprule.js:15
- `lawName` → js/debug/work-wheel/ww_knobs.js:35
- `layer` → js/ui/ui_bake.js:15
- `LAYERS` → js/input/maps/static/aims/am_layers.js:3
- `layout` → js/debug/fps-piano/fp_layout.js:117 · js/debug/knob-master/km_page.js:205 · js/debug/router/dr_layout.js:8 · js/debug/selection-extras/se_layout.js:7 · js/ui/maps/gui-editor/ge_layout.js:7
- `LAYOUT` → js/debug/panel-master/pm_layout.js:5 · js/debug/panel/pn_layout.js:8 · js/debug/selection-extras/se_layout.js:5
- `LAYOUT_DIVE` → js/debug/ai/legend/wiki/lw_layout.js:9
- `layoutFor` → js/ui/maps/gui-editor/ge_layout.js:28
- `learn` → js/debug/ai/ai_learn.js:11
- `LEARN_DIVE` → js/debug/ai/legend/wiki/lw_learn.js:10
- `ledger` → js/core/maps/map-rule/mr_maprule.js:33
- `LEDGER_DIVE` → js/debug/ai/legend/wiki/lw_ledger.js:10
- `ledgerText` → js/core/maps/map-rule/mr_maprule.js:66 · js/debug/de_bench-schedule.js:110
- `LEG_MS` → js/debug/ai/grow/gr_search.js:11
- `LEGEND` → js/debug/fps-piano/fp_doc.js:25
- `LEGEND_DIVE` → js/debug/ai/legend/wiki/lw_legend.js:8
- `LegendView` → js/debug/ai/legend/lg_view.js:34
- `lerp` → js/core/co_math.js:7 · js/rendering/re_tween-renderer.js:4
- `LETTERS` → js/input/in_virtual-keyboard.js:6
- `LEVEL_LABEL` → js/debug/ai/legend/lg_view.js:32
- `levelColor` → js/ui/ui_update-feed.js:160
- `LEVELS` → js/debug/ai/legend/lg_page.js:39 · js/ui/ui_update-feed.js:7
- `life` → js/debug/work-wheel/ww_life.js:7
- `LIFE0` → js/rendering/sun/su_tentacle-loop.js:10
- `lifo` → js/core/que-ops/qo_config.js:19
- `LightTuningLayer` → js/ui/light_tuning_layer.js:73
- `line` → js/debug/de_ops-ledger.js:91
- `LINE_RATIO` → js/ui/ui_update-feed.js:20
- `lineH` → js/ui/ui_update-feed.js:48
- `lines` → js/debug/de_ops-ledger.js:98
- `lineSrc` → js/debug/de_slider-atlas.js:136
- `list` → js/buttons/bu_button-registry.js:80 · js/core/co_gate.js:30 · js/core/maps/map-rule/mr_maprule.js:119 · js/debug/knob-master/km_catalog.js:109 · js/debug/knob-master/km_pin.js:60 · js/debug/knob-master/km_select.js:124 · js/input/droplist/dl_core.js:40 · js/input/in_hotkey-map.js:38 · js/input/in_keyboard.js:119 · js/ui/maps/ma_knob-list.js:17
- `listeners` → js/debug/knob-master/km_pin.js:29 · js/debug/knob-master/km_select.js:50
- `listPalettes` → js/core/co_color-palette.js:91
- `litOf` → js/debug/fps-piano/fp_actions.js:16
- `live` → js/boot/bo_paster.js:184 · js/debug/de_status-badges.js:39
- `LIVE_EXCLUDE` → js/debug/auto-tuner/at_consts.js:14
- `LIVE_KEY` → js/ui/maps/gui-materializer/gm_util.js:17
- `load` → js/core/co_atlas-ledger.js:48 · js/core/co_prefs-store.js:169 · js/debug/auto-tuner/at_state.js:25 · js/debug/de_benchmark.js:139 · js/debug/knob-master/km_master.js:180 · js/debug/knob-master/km_pin.js:39 · js/debug/stats-lab/sl_rows.js:81 · js/input/in_hotkey-map.js:25 · js/rendering/re_noise-mask.js:96 · js/ui/maps/ma_knob-list.js:40 · js/ui/ui_session-clock.js:11
- `LOAD` → js/debug/maps/ai-recipes/rc_load.js:3
- `loadBase` → js/config/cf_config-index.js:71
- `loaded` → js/ui/maps/ma_knob-list.js:15
- `loadPanelConfigs` → js/debug/panels/pa_panel-loader.js:6
- `loadSettings` → js/ui/ui_config-menu.js:117
- `lockRatios` → js/core/governors/go_master-governor.js:20
- `log` → js/core/ms-probe/ms_read.js:68
- `LONG_MS` → js/debug/knob-master/km_input.js:36 · js/ui/maps/gui-editor/ge_util.js:38
- `LONG_PRESS_MS` → js/buttons/bu_button-registry.js:4
- `LOOSE_HIT_R` → js/core/co_config.js:20
- `LooseFields` → js/core/maps/map-rule/mr_loose-fields.js:7
- `looseVsPlanets` → js/physics/ph_collisions.js:167
- `LOWER_WINS` → js/debug/measure/mx_maps.js:20
- `LS_BASE` → js/debug/ai/ai_bytes.js:10
- `LS_CAP` → js/debug/measure/mx_pages.js:12
- `LS_FRAME` → js/debug/ai/ai_frame.js:4
- `LS_GAINS` → js/debug/knob-master/km_master.js:97
- `LS_GAP` → js/debug/ai/ai_util.js:20
- `LS_HIST` → js/debug/ai/ai_util.js:19
- `LS_INDEX` → js/debug/measure/mx_pages.js:10
- `LS_KEY` → js/debug/de_check-list.js:4 · js/debug/de_ink.js:28 · js/debug/history/hi_store.js:6 · js/debug/history/hi_todo.js:6 · js/debug/stats-lab/sl_util.js:5 · js/input/in_hotkey-map.js:5 · js/ui/maps/gui-editor/ge_util.js:13
- `LS_LEDGER` → js/debug/ai/ai_bytes.js:11
- `LS_LEVEL` → js/debug/ai/legend/lg_view.js:30
- `LS_OPEN` → js/debug/knob-master/km_page.js:97 · js/ui/maps/gui-editor/ge_drop.js:10
- `LS_PAGE` → js/debug/measure/mx_pages.js:11
- `LS_PAGES` → js/ui/maps/ma_page-contexts.js:90
- `LS_PICKER` → js/debug/ai/ai_share.js:10
- `LS_PREFIX` → js/debug/work-wheel/ww_util.js:6
- `LS_PRIME` → js/debug/ai/ai_prime.js:9
- `LS_SEEN` → js/debug/history/hi_store.js:7
- `LS_VOICE` → js/debug/ai/ai_learn.js:9
- `mainLoop` → js/main/mn_loop.js:31
- `makeCanvas` → js/debug/de_panel-snap-guides.js:17 · js/debug/de_panel-trail.js:6 · js/rendering/debug-renderer/dg_util.js:14
- `makeLut` → js/rendering/re_pixel-verse.js:4
- `makeParticle` → js/physics/ph_creation.js:38
- `makePayload` → js/debug/checks/ck_clip-probe.js:29
- `makeRects` → js/debug/fps-piano/fp_rects.js:153
- `makeRockShape` → js/core/co_math.js:10
- `makeSpring` → js/physics/ph_creation.js:43
- `man` → js/debug/ai/ai_man.js:5
- `MAN_DIVE` → js/debug/ai/legend/wiki/lw_man.js:9
- `manIsOpen` → js/core/governor/gv_overrides.js:84
- `manReport` → js/core/governor/gv_overrides.js:100
- `manSet` → js/core/governor/gv_overrides.js:86
- `manualKeys` → js/debug/export-config/ec_report.js:23
- `manualLabel` → js/debug/panel/pn_summary.js:36
- `ManualOverrides` → js/core/governor/gv_overrides.js:8
- `MAP` → js/input/maps/static/aims/am_map.js:14 · js/ui/maps/gui-mode/gm_map.js:13
- `MAP_KINDS` → js/debug/measure/mx_maps.js:11
- `MAP_SCALE` → js/input/maps/static/aims/am_state.js:9
- `MapOverlays` → js/debug/de_map-overlays.js:10
- `mapped` → js/debug/knob-master/km_probe.js:66
- `MapRule` → js/core/maps/map-rule/mr_maprule.js:8
- `MAPS` → js/core/ms-probe/ms_maps.js:3
- `MARGIN` → js/ui/light_tuning_layer.js:42
- `mark` → js/core/co_render-pulse.js:242 · js/core/maps/map-rule/mr_collision-fields.js:14 · js/core/maps/map-rule/mr_loose-fields.js:22 · js/core/maps/map-rule/mr_plane-fields.js:19 · js/debug/de_bench-schedule.js:52
- `markAllDirty` → js/rendering/re_pixel-verse.js:35
- `markAuto` → js/debug/de_check-list.js:250
- `markDirty` → js/rendering/re_pixel-verse.js:25
- `markReady` → js/ui/maps/gui-mode/gm_map.js:36
- `markRendered` → js/core/co_render-pulse.js:188 · js/debug/panel/pn_refresh.js:16
- `MARQUEE_HOLD_MS` → js/input/debug/id_util.js:22
- `MARQUEE_SLOP` → js/input/debug/id_util.js:25
- `marqueeClear` → js/input/debug/down/dn_marquee.js:20
- `marqueeStage` → js/input/debug/down/dn_marquee.js:27
- `mask` → js/core/co_render-pulse.js:157 · js/debug/ai/ai_mask.js:16
- `MASK_DIVE` → js/debug/ai/legend/wiki/lw_mask.js:12
- `MASK_SCALE` → js/ui/ui_selection-focus.js:8
- `maskAt` → js/core/maps/map-rule/mr_plane-fields.js:31
- `maskRev` → js/core/co_render-pulse.js:73
- `mass` → js/debug/de_selection-vitals.js:44
- `MASTER` → js/core/governor/gv_gain.js:59 · js/core/governor/gv_gain.js:114 · js/rendering/debug-renderer/dg_master.js:5
- `master` → js/debug/console-view/cv_master.js:4
- `MASTER_D` → js/debug/knob-master/km_page.js:80
- `MASTER_MAX` → js/debug/knob-master/km_master.js:51
- `MASTER_MIN` → js/debug/knob-master/km_master.js:50
- `MASTER_SLIDER_PAD` → js/debug/de_panel-snap-guides.js:6
- `MASTER_SLIDER_W` → js/debug/de_panel-snap-guides.js:7
- `MASTER_TRAVEL` → js/debug/knob-master/km_page.js:82
- `MASTER_W` → js/debug/knob-master/km_page.js:81
- `masterDrag` → js/debug/knob-master/km_page.js:291
- `MasterGovernor` → js/core/governors/go_master-governor.js:4
- `masterReset` → js/debug/knob-master/km_page.js:298
- `MasterSliderRenderer` → js/debug/de_master-slider-renderer.js:24
- `match` → js/core/co_quality-ladder.js:34
- `max` → js/core/governor/gv_class.js:54 · js/core/governor/gv_class.js:61
- `MAX_CELL` → js/debug/fps-piano/fp_const.js:140
- `MAX_DEPTH` → js/input/maps/static/aims/am_state.js:8
- `MAX_FILL` → js/rendering/re_partial.js:66
- `MAX_HIST` → js/debug/ai/ai_util.js:21
- `MAX_IMPACTS` → js/entities/noon-titan/nt_consts.js:24
- `MAX_LINES` → js/debug/ai/ai_util.js:22
- `MAX_LIVE_PARTICLES` → js/debug/de_benchmark.js:40
- `MAX_REGIONS` → js/rendering/re_partial.js:28
- `MAX_SAMPLES` → js/core/dormancy/dm_geom.js:4
- `MAX_SHOTS` → js/entities/noon-titan/nt_consts.js:8
- `MAX_SPACE` → js/core/render-pulse/rp_red.js:7
- `MAX_STRIDE` → js/core/render-pulse/rp_adapt.js:7
- `MAX_SURVIVORS` → js/physics/tick/pt_loose.js:13
- `MAX_W` → js/ui/ui_update-feed.js:21
- `maxDestPx` → js/rendering/re_sun-atlas.js:32
- `maximizePanel` → js/debug/router/dr_dock.js:38
- `maxSize` → js/core/co_state-cache.js:11
- `maxStepsThisFrame` → js/main/mn_step.js:20
- `measure` → js/debug/ai/ai_measure.js:14 · js/debug/work-wheel/ww_measure.js:5
- `MEASURE_MS` → js/debug/auto-tuner/at_consts.js:7
- `members` → js/core/governor/gv_gain.js:127
- `Memos` → js/debug/de_memos.js:72
- `MemProbe` → js/core/co_mem-probe.js:112
- `MERGE_PX` → js/debug/ai/touch/tc_routes.js:31
- `mergeDelay` → js/physics/ph_creation.js:109
- `mergePlanes` → js/physics/tick/pt_planes.js:7
- `MESH_POINTS` → js/ui/ui_update-pop.js:18
- `metres` → js/core/co_scale.js:55
- `METRICS` → js/debug/de_ops-ledger.js:5
- `metricsForWidth` → js/debug/fps-piano/fp_layout.js:110
- `MIGRATE` → js/debug/stats-lab/sl_migrate.js:7
- `MIGRATED_KEY` → js/ui/maps/gui-editor/ge_util.js:20
- `migrateFixedStats` → js/debug/stats-lab/sl_migrate.js:9
- `MIN_CELL` → js/debug/fps-piano/fp_const.js:126
- `MIN_CLUSTER` → js/debug/ai/touch/tc_routes.js:30
- `MIN_EFFECT_MS` → js/debug/ai/hello/he_sweep.js:16
- `MIN_GAP` → js/debug/de_panel-arrange.js:6 · js/debug/de_panel-snap-guides.js:10
- `MIN_HONEST_FRAMES` → js/debug/ai/ai_util.js:26
- `MIN_HONEST_MS` → js/debug/ai/ai_util.js:27
- `MIN_HORIZON` → js/core/dormancy/dm_geom.js:5
- `MIN_KEYS` → js/core/render-pulse/rp_auto-m1.js:9 · js/core/render-pulse/rp_red.js:5
- `MIN_LAYER_ALPHA` → js/rendering/re_accumulator.js:8
- `MIN_PAINTS` → js/core/render-pulse/rp_auto-m1.js:12
- `MIN_W` → js/debug/ai/ai_frame.js:6
- `MINIMIZE_BTN_SIZE` → js/debug/panel-master/pm_metrics.js:7
- `minutes` → js/ui/ui_session-clock.js:43
- `MIXER` → js/debug/panel/pn_mixer.js:6
- `MO` → js/rendering/re_sun-atlas.js:15 · js/rendering/sun/su_knobs.js:6
- `mode` → js/core/governors/go_gui-governor.js:11 · js/debug/checks/ck_clip-probe.js:90 · js/debug/de_ghost-view.js:18 · js/input/in_aims.js:22 · js/input/maps/static/ma_aims-edge.js:39 · js/ui/ui_selection-focus.js:30
- `MODE_ICON` → js/input/in_selection-tool.js:12
- `MODE_TICK` → js/core/co_anim-ops.js:18
- `MODEL` → js/ui/maps/menubar/mb_model.js:3
- `modeName` → js/boot/bo_paster.js:187 · js/debug/work-wheel/ww_knobs.js:33
- `MODES` → js/debug/de_benchmark.js:22 · js/input/in_selection-tool.js:11 · js/ui/maps/gui-mode/gm_modes.js:6
- `modes` → js/debug/de_benchmark.js:389 · js/debug/router/dr_modes.js:12
- `MODIFIERS` → js/input/in_keyboard.js:14
- `MODS` → js/input/in_virtual-keyboard.js:35
- `MONO` → js/debug/knob-master/km_page.js:90
- `mount` → js/debug/ai/split/sp_view.js:33 · js/debug/measure/mx_board.js:20 · js/ui/maps/menubar/mb_mount.js:7 · js/ui/ui_update-pop.js:81
- `MOUNT` → js/ui/maps/menubar/mb_mount.js:5
- `move` → js/debug/knob-master/km_input.js:67 · js/debug/knob-master/km_pin.js:84 · js/input/debug/id_move.js:14 · js/input/maps/static/aims/am_state.js:69 · js/rendering/re_pixel-verse.js:98
- `moveRow` → js/debug/stats-lab/sl_rows.js:60
- `moveTo` → js/input/maps/static/aims/am_state.js:41
- `msBudget` → js/core/governor/gv_cache.js:32
- `MsProbe` → js/core/co_ms-probe.js:25
- `multiply` → js/core/governor/gv_class.js:65
- `MX_DIVE` → js/debug/ai/legend/wiki/lw_mx.js:10
- `NAME_H` → js/debug/knob-master/km_page.js:77
- `names` → js/core/maps/map-rule/mr_maprule.js:117 · js/debug/de_map-overlays.js:18
- `near` → js/physics/maps/dynamic/gravity-field/gf_gather.js:31
- `nearR2` → js/physics/maps/static/ma_sun-grav-map.js:32
- `NEUTRAL` → js/core/governor/gv_gain.js:43 · js/debug/knob-master/km_master.js:52
- `next` → js/debug/de_stat-charts.js:145
- `nextId` → js/physics/ph_creation.js:36
- `nextName` → js/boot/bo_paster.js:190
- `noAddress` → js/debug/de_bench-schedule.js:62
- `NoiseMask` → js/rendering/re_noise-mask.js:78
- `noiseMaskTick` → js/rendering/re_noise-mask.js:261
- `nonFinite` → js/debug/measure/mx_maps.js:75
- `NoonTitan` → js/entities/en_noon-titan.js:21
- `normalizeOrdinal` → js/core/co_version.js:47
- `note` → js/input/droplist/dl_core.js:68
- `noteCollision` → js/physics/maps/dynamic/gravity-field/gf_update.js:82
- `notePaint` → js/core/maps/map-rule/mr_renter.js:192
- `noteThrow` → js/input/in_key-health.js:18
- `Nova` → js/rendering/effects/ef_nova.js:25
- `NovaFields` → js/core/maps/map-rule/mr_nova-fields.js:9
- `now` → js/debug/knob-master/km_input.js:42 · js/ui/ui_session-clock.js:10
- `num` → js/debug/de_panel-style.js:22
- `off` → js/rendering/re_noise-mask.js:121
- `OFF` → js/ui/ui_session-clock.js:4
- `offer` → js/debug/de_button-rebind.js:76
- `OFFER_MS` → js/debug/de_button-rebind.js:6
- `offerName` → js/debug/work-wheel/ww_knobs.js:37
- `Offset` → js/input/maps/static/ma_aims-profiles.js:54
- `on` → js/debug/de_ghost-view.js:13 · js/debug/de_graph-bake.js:150
- `onBlur` → js/debug/de_knob-master.js:55
- `onBurnStart` → js/heat/he_burning-system.js:80
- `onCardTap` → js/ui/ui_update-pop.js:298
- `onChange` → js/debug/knob-master/km_pin.js:94 · js/debug/knob-master/km_select.js:128
- `onChoose` → js/ui/ui_update-pop.js:282
- `onCommit` → js/input/in_virtual-keyboard.js:92
- `onDown` → js/debug/work-wheel/ww_input.js:6 · js/input/maps/static/ma_aims-profiles.js:11 · js/input/maps/static/ma_aims-profiles.js:30 · js/input/maps/static/ma_aims-profiles.js:64
- `onHold` → js/ui/ui_canvas-satellites.js:80 · js/ui/ui_canvas-satellites.js:107 · js/ui/ui_canvas-satellites.js:117
- `onLong` → js/debug/de_knob-master.js:79
- `onLongPress` → js/debug/de_graph-panel.js:72
- `onMove` → js/input/maps/static/ma_aims-profiles.js:12 · js/input/maps/static/ma_aims-profiles.js:35 · js/input/maps/static/ma_aims-profiles.js:65
- `onPageChange` → js/debug/console-view/cv_sync.js:7 · js/debug/router/dr_modes.js:175
- `onResize` → js/input/in_aims.js:54
- `onTap` → js/debug/de_knob-master.js:78 · js/input/debug/down/dn_blobs.js:11 · js/input/debug/down/dn_blobs.js:25 · js/input/debug/down/dn_blobs.js:29 · js/ui/ui_canvas-satellites.js:76 · js/ui/ui_canvas-satellites.js:79 · js/ui/ui_canvas-satellites.js:83 · js/ui/ui_canvas-satellites.js:86 · js/ui/ui_canvas-satellites.js:89 · js/ui/ui_canvas-satellites.js:92 · js/ui/ui_canvas-satellites.js:96 · js/ui/ui_canvas-satellites.js:99 · js/ui/ui_canvas-satellites.js:102 · js/ui/ui_canvas-satellites.js:106 · js/ui/ui_canvas-satellites.js:112 · js/ui/ui_canvas-satellites.js:116 · js/ui/ui_canvas-satellites.js:120
- `onUp` → js/debug/work-wheel/ww_input.js:34 · js/input/maps/static/ma_aims-profiles.js:17 · js/input/maps/static/ma_aims-profiles.js:41 · js/input/maps/static/ma_aims-profiles.js:66
- `onViewportChange` → js/ui/maps/gui-editor/ge_grid.js:8
- `open` → js/debug/ai/ai_shell.js:28 · js/debug/ai/legend/lg_view.js:45 · js/debug/de_check-list.js:64 · js/debug/de_knob-master.js:72 · js/debug/de_sat-blobs.js:38 · js/debug/de_stats-editor.js:102 · js/debug/de_tetris-fan.js:98 · js/debug/fps-piano/fp_piano.js:72 · js/ui/maps/ma_page-contexts.js:294
- `openReadScope` → js/core/governor/gv_registry.js:28
- `openResizeBlobs` → js/input/debug/down/dn_blobs.js:7
- `openSet` → js/debug/knob-master/km_page.js:104
- `OPS` → js/debug/ai/ai_bytes.js:34 · js/debug/de_stats-editor.js:7
- `ops` → js/debug/ai/ai_ops.js:11
- `opsDeferred` → js/core/co_que-ops.js:70
- `OpsLedger` → js/debug/de_ops-ledger.js:26
- `opsProcessed` → js/core/co_que-ops.js:69
- `opsSkipped` → js/core/co_que-ops.js:71
- `opsStaggered` → js/core/co_que-ops.js:72
- `ORBIT_MULT` → js/entities/noon-titan/nt_consts.js:3
- `ORBIT_WOBBLE` → js/entities/noon-titan/nt_consts.js:4
- `orbitalPeriodAt` → js/core/co_scale.js:80
- `orbitalSpeedAt` → js/core/co_scale.js:73
- `ORDER` → js/debug/flow/fl_model.js:41
- `order` → js/rendering/re_partial.js:123
- `ORDER_CHIPS` → js/debug/fps-piano/fp_const.js:44
- `ORDER_LABELS` → js/debug/flow/fl_model.js:92
- `ORDER_NAMES` → js/rendering/re_partial.js:53
- `ORDER_POLICIES` → js/core/que-ops/qo_config.js:16
- `orderPolicies` → js/core/co_que-ops.js:82
- `orderPolicy` → js/core/co_que-ops.js:81
- `ORDERS` → js/rendering/re_partial.js:52
- `originOf` → js/debug/ai/ai_util.js:112
- `orphans` → js/debug/knob-master/km_catalog.js:63
- `otherPlanesAt` → js/core/maps/map-rule/mr_plane-fields.js:41
- `OVER_K` → js/core/governors/go_resolution-governor.js:9
- `overdue` → js/debug/de_bench-schedule.js:93
- `OVERLAY` → js/physics/maps/dynamic/gravity-field/gf_overlay.js:5
- `OverlaysModule` → js/ui/ui_overlays.js:13
- `OVERRIDE_DEFAULTS` → js/core/governor/gv_defaults.js:6
- `p36` → js/debug/ai/bytes/by_codec.js:20
- `pack` → js/core/future-cache/fc_pack.js:6
- `PACK` → js/core/ms-probe/ms_entry.js:4
- `packed` → js/core/future-cache/fc_state.js:30
- `packOff` → js/input/droplist/dl_camera.js:47 · js/input/droplist/dl_camera.js:89 · js/input/droplist/dl_debug.js:46
- `packs` → js/debug/de_graph-panel.js:55 · js/debug/stats-lab/sl_read.js:33
- `PAD` → js/debug/de_panel-info.js:10 · js/debug/de_sat-blobs.js:8 · js/debug/knob-master/km_page.js:74 · js/ui/maps/ma_panel-port.js:8 · js/ui/ui_update-pop.js:14
- `page` → js/debug/maps/ma_console-pages.js:17 · js/debug/maps/ma_graph-pages.js:38 · js/debug/maps/ma_panel-pages.js:27 · js/debug/measure/mx_pages.js:185
- `PAGE_CAP_DEFAULT` → js/debug/measure/mx_pages.js:20
- `PAGE_DIVE` → js/debug/ai/legend/wiki/lw_page.js:9
- `pageById` → js/ui/maps/ma_page-contexts.js:157
- `PageContexts` → js/ui/maps/ma_page-contexts.js:310
- `pageFor` → js/ui/maps/ma_page-contexts.js:205
- `pageId` → js/debug/maps/ma_console-pages.js:18 · js/debug/maps/ma_graph-pages.js:39 · js/debug/maps/ma_panel-pages.js:28
- `pageIdFor` → js/ui/maps/ma_page-contexts.js:214
- `pageName` → js/debug/maps/ma_console-pages.js:19 · js/debug/maps/ma_graph-pages.js:40 · js/debug/maps/ma_panel-pages.js:29
- `pageNum` → js/debug/maps/ma_console-pages.js:20 · js/debug/maps/ma_graph-pages.js:41 · js/debug/maps/ma_panel-pages.js:30
- `pageNumber` → js/debug/router/dr_faces.js:60 · js/debug/router/dr_modes.js:111
- `pageOf` → js/debug/maps/ma_graph-pages.js:43 · js/debug/maps/ma_panel-pages.js:32 · js/debug/router/dr_faces.js:71
- `PAGES` → js/debug/maps/ma_panel-pages.js:4 · js/debug/router/dr_faces.js:45 · js/ui/maps/ma_page-contexts.js:137
- `Pages` → js/debug/measure/mx_pages.js:113
- `pages` → js/debug/router/dr_modes.js:112 · js/ui/maps/ma_page-contexts.js:153 · js/ui/maps/ma_page-contexts.js:312
- `paint` → js/core/co_cycle-meter.js:39 · js/debug/de_fps-counter.js:35 · js/ui/maps/gui-materializer/gm_paint.js:7
- `PAINT_MS` → js/debug/measure/mx_board.js:14
- `PAINT_STEP` → js/debug/fps-piano/fp_const.js:244
- `paintedAge` → js/core/co_render-pulse.js:87
- `PaintingButton` → js/paint/pt_painting-button.js:6
- `PaintingState` → js/paint/pt_painting-state.js:7
- `PAL_NAMES` → js/core/co_state.js:32
- `PALS` → js/core/co_state.js:22
- `PAN_ACCEL` → js/input/maps/static/ma_aims-profiles.js:22
- `PAN_FRACTION_PER_SEC` → js/debug/selection-extras/se_metrics.js:11
- `PAN_SPEED` → js/input/in_keyboard.js:190
- `PAN_SPEED_FAST` → js/input/in_keyboard.js:191
- `PAN_STEP` → js/input/droplist/dl_core.js:3
- `Panel` → js/debug/de_panel.js:17
- `PANEL_FIELDS` → js/core/co_prefs-store.js:11
- `PanelArrange` → js/debug/de_panel-arrange.js:14
- `panelHz` → js/debug/fps-piano/fp_screen.js:15
- `PanelInfo` → js/debug/de_panel-info.js:12
- `PanelMasterSlider` → js/debug/de_panel-master.js:20
- `panelMasterStage` → js/input/debug/down/dn_master.js:53
- `PanelPages` → js/debug/maps/ma_panel-pages.js:18
- `PanelPort` → js/ui/maps/ma_panel-port.js:13
- `panels` → js/debug/knob-master/km_catalog.js:113
- `PANELS_DIVE` → js/debug/ai/legend/wiki/lw_panels.js:9
- `PanelSnapGuides` → js/debug/de_panel-snap-guides.js:24
- `PanelStyle` → js/debug/de_panel-style.js:28
- `PanelTrail` → js/debug/de_panel-trail.js:13
- `PARSE` → js/debug/panel/pn_parse.js:7
- `Partial` → js/rendering/re_partial.js:68
- `ParticlesModule` → js/rendering/re_particles.js:8
- `PARTS` → js/core/co_dormancy.js:10 · js/core/co_future-cache.js:12 · js/core/co_ms-probe.js:10 · js/debug/ai/ai_curve.js:10 · js/debug/de_ai-console.js:43 · js/debug/de_auto-tuner.js:10 · js/debug/de_console-view.js:11 · js/debug/de_export-config.js:9 · js/debug/de_panel-master.js:8 · js/debug/de_panel.js:70 · js/debug/de_router.js:14 · js/debug/de_selection-panel-extras.js:9 · js/debug/de_stats-lab.js:9 · js/debug/de_work-wheel.js:13 · js/entities/en_noon-titan.js:9 · js/input/in_debug.js:10 · js/input/maps/static/ma_aims.js:11 · js/physics/maps/dynamic/ma_gravity-field.js:10 · js/rendering/re_debug-renderer.js:17 · js/rendering/re_effects.js:10 · js/ui/maps/ma_gui-materializer.js:10 · js/ui/maps/ma_gui-menubar.js:11 · js/ui/maps/ma_html-gui-editor.js:18
- `pass` → js/core/co_gate.js:20
- `PASSIVE` → js/debug/fps-piano/fp_rects.js:193
- `PassProbe` → js/debug/de_draw-call-counter.js:92
- `PASTE` → js/debug/ai/share/sh_paste.js:3
- `Paster` → js/boot/bo_paster.js:4
- `PATH_METHODS` → js/debug/de_draw-call-counter.js:85
- `paused` → js/core/co_state.js:66 · js/core/governors/go_gui-governor.js:16 · js/core/governors/go_tween-governor.js:59
- `pausedCount` → js/core/governors/go_tween-governor.js:56
- `pcountEl` → js/main/mn_dom.js:10
- `pct` → js/boot/bo_paster.js:185 · js/debug/de_status-badges.js:133 · js/main/mn_veil.js:39
- `PCT_ID` → js/main/mn_veil.js:28
- `peekAt` → js/core/future-cache/fc_pack.js:84
- `pending` → js/core/co_post-buffer.js:101
- `period` → js/debug/work-wheel/ww_knobs.js:25
- `PERSIST` → js/debug/stats-lab/sl_rows.js:75
- `phantomLabel` → js/core/future-cache/fc_query.js:34
- `phase` → js/boot/bo_paster.js:186 · js/rendering/effects/ef_ash-overlay.js:60
- `phaseAvg` → js/core/co_render-pulse.js:250
- `phaseClose` → js/physics/tick/pt_phase.js:33
- `phaseOn` → js/physics/tick/pt_phase.js:19
- `phaseOpen` → js/physics/tick/pt_phase.js:11
- `PhysicsCounter` → js/debug/de_physics-counter.js:12
- `PhysicsGov` → js/core/governor/gv_physics.js:6
- `physicsGravField` → js/main/mn_frame-steps.js:76
- `PhysicsPiano` → js/debug/piano/pi_physics.js:42
- `physicsTick` → js/main/mn_step.js:26
- `physSpeed` → js/core/co_state.js:65
- `PI2` → js/core/co_math.js:3 · js/rendering/re_sun-bake.js:7
- `pianoLabel` → js/core/co_render-pulse.js:156
- `PianoPort` → js/debug/fps-piano/fp_port.js:53
- `pianos` → js/debug/ai/ai_pianos.js:41
- `PIANOS_DIVE` → js/debug/ai/legend/wiki/lw_pianos.js:10
- `pick` → js/rendering/re_noise-mask.js:228 · js/ui/maps/ma_panel-port.js:172
- `pin` → js/debug/panel/pn_state.js:17 · js/ui/maps/gui-editor/ge_pin.js:5
- `PIN_R` → js/debug/knob-master/km_page.js:78
- `pinAll` → js/debug/knob-master/km_pin.js:71
- `pinSelection` → js/debug/de_knob-master.js:111
- `pixels` → js/core/co_scale.js:57
- `PIXELS_DIVE` → js/debug/ai/legend/wiki/lw_pixels.js:10
- `PixelVerse` → js/rendering/re_pixel-verse.js:10
- `place` → js/ui/ui_sun-spread.js:15
- `Plan` → js/debug/de_ai-plan.js:39
- `plan` → js/ui/virtual/vs_model.js:36
- `PlaneFields` → js/core/maps/map-rule/mr_plane-fields.js:6
- `play` → js/core/future-cache/fc_play.js:7 · js/debug/de_graph-bake.js:111
- `playheadTick` → js/core/future-cache/fc_query.js:12
- `playNext` → js/core/future-cache/fc_play.js:8
- `POCO` → js/debug/maps/ai-recipes/rc_poco.js:3
- `pointer` → js/debug/fps-piano/fp_rects.js:213
- `POINTER` → js/debug/panel/pn_pointer.js:5 · js/input/maps/static/aims/am_pointer.js:5
- `POINTER_SLOP` → js/input/in_selection-tool.js:8
- `pointerDown` → js/ui/maps/ma_panel-port.js:183
- `pointerMove` → js/ui/maps/ma_panel-port.js:190
- `pointerUp` → js/ui/maps/ma_panel-port.js:196
- `points` → js/debug/ai/touch/tc_routes.js:65
- `POLY_MIN_DIST` → js/input/in_selection-tool.js:9
- `pop` → js/ui/ui_update-pop.js:210
- `POST_HOSTS` → js/debug/ai/carry/cy_post.js:7
- `PostBuffer` → js/core/co_post-buffer.js:45
- `power` → js/debug/ai/ai_power.js:11
- `POWER` → js/debug/knob-manual/km_power.js:3
- `POWER_DIVE` → js/debug/ai/legend/wiki/lw_power.js:9
- `PREDICT_DIVE` → js/debug/ai/legend/wiki/lw_predict.js:10
- `PREF_REGISTRY` → js/debug/profile/pr_prefs.js:7
- `PREFIXES` → js/debug/profile/pr_prefs.js:4
- `PREFS_KEY` → js/debug/ai/ai_hello.js:13
- `PrefsStore` → js/core/co_prefs-store.js:50
- `prepare` → js/debug/fps-piano/fp_piano.js:25 · js/debug/work-wheel/ww_life.js:19
- `prepGhostFar` → js/physics/tick/pt_gravity.js:34
- `present` → js/rendering/re_pixel-verse.js:123
- `presentDivisors` → js/core/co_render-pulse.js:57
- `presentHz` → js/core/co_render-pulse.js:46
- `presetById` → js/ui/virtual/vs_model.js:19
- `PRESETS` → js/ui/virtual/vs_constants.js:14
- `press` → js/input/in_virtual-keyboard.js:161
- `pressure` → js/core/co_que-ops.js:94 · js/core/governor/gv_class.js:191 · js/core/governors/go_master-governor.js:49 · js/input/in_keyboard.js:141
- `preventDefault` → js/input/input/ii_chain.js:16
- `prime` → js/debug/ai/ai_prime.js:51
- `PRIME_DIVE` → js/debug/ai/legend/wiki/lw_prime.js:9
- `priority` → js/core/que-ops/qo_config.js:17
- `probe` → js/input/droplist/dl_camera.js:16 · js/input/droplist/dl_camera.js:27 · js/input/droplist/dl_camera.js:43 · js/input/droplist/dl_camera.js:84 · js/input/droplist/dl_debug.js:34 · js/input/droplist/dl_keys.js:20 · js/input/droplist/dl_painting.js:11 · js/input/droplist/dl_render-path.js:24 · js/input/droplist/dl_stats.js:12 · js/input/droplist/dl_stats.js:27 · js/input/droplist/dl_stats.js:34 · js/input/droplist/dl_stats.js:60 · js/input/droplist/dl_stats.js:66 · js/input/droplist/dl_stats.js:76 · js/input/droplist/dl_stats.js:93 · js/input/droplist/dl_stats.js:105 · js/input/droplist/dl_stats.js:117 · js/input/droplist/dl_stats.js:127 · js/input/droplist/dl_stats.js:137 · js/input/droplist/dl_stats.js:144 · js/input/droplist/dl_system.js:47 · js/input/droplist/dl_system.js:63 · js/input/droplist/dl_system.js:76 · js/input/droplist/dl_system.js:96 · js/input/droplist/dl_system.js:120 · js/input/droplist/dl_system.js:183 · js/input/droplist/dl_system.js:210 · js/input/droplist/dl_system.js:221 · js/input/droplist/dl_system.js:228 · js/input/droplist/dl_system.js:235 · js/input/droplist/dl_system.js:243 · js/input/droplist/dl_system.js:252 · js/input/droplist/dl_system.js:266 · js/input/in_key-health.js:16
- `PROBE_BREAK_ORD` → js/debug/ai/ai_todo.js:13
- `PROBE_DIVE` → js/debug/ai/legend/wiki/lw_probe.js:9
- `PROBE_OF` → js/debug/de_tetris-fan.js:24
- `probeSources` → js/debug/stats-lab/sl_sources.js:9
- `probesTsv` → js/debug/de_stats-export.js:54
- `processedLabel` → js/core/governor/gv_input.js:35
- `profile` → js/debug/ai/ai_profile.js:12 · js/input/in_aims.js:21
- `Profile` → js/debug/profile/pr_store.js:22
- `PROFILE_DIVE` → js/debug/ai/legend/wiki/lw_profile.js:10
- `PROFILES` → js/core/governors/go_governor-profiles.js:5
- `profiles` → js/core/governors/go_governor-profiles.js:95 · js/debug/de_trail-profiles.js:45
- `progress` → js/debug/de_graph-bake.js:33
- `progressLine` → js/debug/ai/split/sp_feed.js:32
- `promote` → js/core/governor/gv_promote.js:24
- `promoted` → js/core/governor/gv_promote.js:77
- `promoteMachine` → js/core/governor/gv_overrides.js:119
- `provoke` → js/entities/noon-titan/nt_hurt.js:8
- `prune` → js/debug/measure/mx_pages.js:213
- `PS` → js/debug/fps-piano/fp_state.js:7
- `PSTRIDE` → js/core/future-cache/fc_util.js:39 · js/debug/de_ghost-view.js:8
- `pulse` → js/core/maps/map-rule/mr_impact-field.js:14 · js/core/maps/map-rule/mr_renter.js:113 · js/rendering/sun/su_knobs.js:18
- `PulseAdapt` → js/core/render-pulse/rp_adapt.js:30
- `PulseCheckup` → js/core/render-pulse/rp_checkup.js:11
- `pump` → js/core/future-cache/fc_shadow.js:146
- `PUNCT` → js/input/in_virtual-keyboard.js:11
- `PUNCT_ID` → js/input/in_virtual-keyboard.js:54
- `purgeResidue` → js/core/governor/gv_overrides.js:56
- `push` → js/core/co_state-cache.js:76 · js/debug/de_stats.js:13 · js/debug/de_stats.js:51 · js/ui/ui_update-feed.js:113
- `pxPerAu` → js/core/co_scale.js:59
- `QualityLadder` → js/core/co_quality-ladder.js:12
- `QueOps` → js/core/co_que-ops.js:15
- `queOpsCeiling` → js/core/co_render-pulse.js:215
- `queopsPostTick` → js/main/mn_frame-steps.js:51
- `queopsTick` → js/main/mn_frame-steps.js:49
- `query` → js/core/future-cache/fc_query.js:5
- `queryHeat` → js/heat/maps/dynamic/ma_burn-map.js:41
- `queueMinutes` → js/debug/maps/ma_ai-templates.js:49
- `queueSize` → js/core/co_que-ops.js:65
- `R` → js/input/in_virtual-keyboard.js:4
- `radius` → js/debug/de_selection-vitals.js:45
- `RADIUS_SPAN` → js/rendering/re_cull.js:25
- `RAGE_AT` → js/entities/noon-titan/nt_consts.js:17
- `RAGE_EVERY_MS` → js/entities/noon-titan/nt_consts.js:13
- `RATE_BANDS` → js/debug/fps-piano/fp_const.js:85
- `rateOf` → js/ui/maps/gui-editor/ge_shell.js:29
- `rates` → js/debug/piano/pi_input.js:93 · js/debug/piano/pi_physics.js:91
- `RATES_DIVE` → js/debug/ai/legend/wiki/lw_rates.js:10
- `RAW` → js/debug/ai/hello/he_raw.js:16
- `raw` → js/rendering/re_alpha-play.js:30
- `rays` → js/rendering/sun/su_knobs.js:16
- `RDX` → js/debug/ai/bytes/by_codec.js:18
- `reached` → js/debug/de_bench-schedule.js:58
- `READ` → js/core/ms-probe/ms_read.js:5 · js/debug/stats-lab/sl_read.js:8
- `read` → js/debug/stats-lab/sl_read.js:11
- `readAll` → js/debug/stats-lab/sl_read.js:26
- `readingsTsv` → js/debug/de_stats-export.js:39
- `readPayload` → js/debug/checks/ck_clip-probe.js:52
- `readScopeStats` → js/core/governor/gv_registry.js:30
- `readStat` → js/ui/maps/ma_knob-list.js:25
- `readState` → js/debug/de_fps-detail.js:33
- `ready` → js/debug/de_graph-bake.js:32 · js/debug/de_status-badges.js:42 · js/physics/maps/static/ma_sun-grav-map.js:33
- `REAL` → js/core/co_scale.js:8
- `realHz` → js/debug/fps-piano/fp_screen.js:41
- `reallocs` → js/rendering/re_dot-atlas.js:27
- `realT` → js/debug/fps-piano/fp_screen.js:109
- `rebuild` → js/debug/de_panel-snap-guides.js:33 · js/input/maps/static/aims/am_map.js:31
- `rebuildTemporal` → js/debug/fps-piano/fp_temporal.js:53
- `RECIPE` → js/debug/maps/ma_ai-recipes.js:13
- `RECIPES` → js/debug/maps/ma_ai-recipes.js:11
- `RECIPES_DIVE` → js/debug/ai/legend/wiki/lw_recipes.js:9
- `recomputeAllOn` → js/debug/fps-piano/fp_temporal.js:47
- `RECORD` → js/core/ms-probe/ms_record.js:5
- `record` → js/core/ms-probe/ms_record.js:35
- `recordLiveTick` → js/core/future-cache/fc_play.js:53
- `rect` → js/rendering/re_partial.js:195
- `rects` → js/rendering/re_noise-mask.js:158 · js/rendering/re_partial.js:161
- `Red` → js/core/render-pulse/rp_red.js:53
- `redoLayout` → js/debug/router/dr_layout.js:47
- `REDUCERS` → js/debug/de_stats-editor.js:16
- `REF_STEP` → js/debug/flow/fl_model.js:174
- `refold` → js/core/governor/gv_gain.js:91
- `refresh` → js/core/maps/map-rule/mr_renter.js:143 · js/input/in_aims.js:56 · js/rendering/re_dot-atlas.js:58
- `REFRESH` → js/debug/panel/pn_refresh.js:3
- `refreshAll` → js/core/maps/map-rule/mr_maprule.js:75
- `refreshView` → js/debug/de_graph-panel.js:37
- `refused` → js/debug/de_bench-schedule.js:61
- `regionGrid` → js/debug/fps-piano/fp_stats.js:42 · js/rendering/re_partial.js:34
- `regions` → js/debug/ai/touch/tc_routes.js:79 · js/rendering/re_partial.js:94
- `RegionSource` → js/rendering/re_noise-mask.js:224
- `register` → js/buttons/bu_button-registry.js:10 · js/core/co_anim-ops.js:41 · js/core/governor/gv_registry.js:33 · js/input/droplist/dl_core.js:21 · js/input/maps/static/aims/am_register.js:10
- `REGISTER` → js/input/maps/static/aims/am_register.js:5
- `registerCounter` → js/debug/de_ops-ledger.js:33
- `registerDimension` → js/debug/de_ops-ledger.js:29
- `registerElement` → js/input/maps/static/aims/am_register.js:32
- `registerEngineSource` → js/debug/stats-lab/sl_sources.js:30
- `registerSubject` → js/core/co_que-ops.js:64
- `registerTween` → js/core/governors/go_tween-governor.js:7
- `registrants` → js/core/co_post-buffer.js:102
- `REJECT` → js/core/co_quality-ladder.js:4
- `relayout` → js/ui/maps/gui-materializer/gm_shell.js:48
- `release` → js/core/co_atlas-ledger.js:32 · js/core/co_mem-probe.js:151 · js/debug/flow/fl_port.js:75 · js/debug/fps-piano/fp_port.js:76 · js/debug/work-wheel/ww_life.js:89 · js/input/in_virtual-keyboard.js:184 · js/ui/maps/ma_panel-port.js:47 · js/ui/virtual/vs_port.js:72
- `remaining` → js/core/co_que-ops.js:50
- `remove` → js/debug/history/hi_todo.js:142 · js/tuning/tu_tuning-layer.js:29
- `REMOVE_MS` → js/ui/maps/gui-materializer/gm_tick.js:16
- `removeById` → js/core/co_que-ops.js:63
- `removePage` → js/ui/maps/ma_page-contexts.js:274
- `removeRow` → js/debug/stats-lab/sl_rows.js:50
- `render` → js/debug/controls/cn_button.js:9 · js/debug/controls/cn_checkbox.js:8 · js/debug/controls/cn_color.js:9 · js/debug/controls/cn_dropdown.js:9 · js/debug/controls/cn_knob.js:10 · js/debug/controls/cn_renderer.js:15 · js/debug/controls/cn_reset-button.js:8 · js/debug/controls/cn_slider.js:9 · js/debug/controls/cn_wide-button.js:11 · js/debug/de_button-rebind.js:93 · js/debug/de_ghost-view.js:20 · js/debug/de_map-overlays.js:43 · js/debug/de_master-slider-renderer.js:83 · js/debug/flow/fl_port.js:93 · js/debug/fps-piano/fp_piano.js:98 · js/debug/fps-piano/fp_port.js:93 · js/debug/panel-master/pm_render.js:10 · js/debug/work-wheel/ww_render.js:5 · js/debug/work-wheel/ww_render.js:6 · js/entities/noon-titan/nt_render.js:8 · js/input/in_selection-tool.js:196 · js/ui/maps/gui-editor/ge_render.js:7 · js/ui/maps/ma_panel-port.js:121 · js/ui/ui_canvas-satellites.js:246 · js/ui/ui_selection-focus.js:34 · js/ui/ui_zoom-enhancer.js:45 · js/ui/virtual/vs_port.js:75
- `RENDER` → js/debug/panel-master/pm_render.js:8 · js/entities/noon-titan/nt_render.js:6
- `RENDER_PATHS` → js/core/governor/gv_render-path.js:6
- `RENDER_SCALE_LADDER` → js/main/mn_dom.js:13
- `renderAims` → js/main/mn_frame-steps.js:141
- `renderCharge` → js/main/mn_frame-steps.js:104
- `renderCycleMeter` → js/main/mn_frame-steps.js:88
- `renderDomPaint` → js/main/mn_frame-steps.js:142
- `renderDrawAll` → js/main/mn_frame-steps.js:89
- `renderedLabel` → js/core/governor/gv_render.js:50
- `renderFlowPort` → js/main/mn_frame-steps.js:138
- `renderFrameSkipProxy` → js/core/governor/gv_overrides.js:190
- `RenderGov` → js/core/governor/gv_render.js:6
- `renderMapOverlays` → js/main/mn_frame-steps.js:115
- `renderMasterSlider` → js/rendering/debug-renderer/dg_master.js:6
- `renderNoonTitan` → js/main/mn_frame-steps.js:117
- `renderPanel` → js/rendering/debug-renderer/dg_shell.js:26
- `renderParticles` → js/rendering/re_particle-management.js:18
- `renderPath` → js/core/governor/gv_render-path.js:16
- `renderPathName` → js/core/governor/gv_overrides.js:192
- `renderPianoPort` → js/main/mn_frame-steps.js:129
- `RenderPulse` → js/core/co_render-pulse.js:9
- `renderReserve` → js/core/co_render-pulse.js:211
- `renderSatellites` → js/main/mn_frame-steps.js:139
- `renderScale` → js/main/mn_viewport.js:18
- `renderSelection` → js/main/mn_frame-steps.js:140
- `renderSelectionFocus` → js/main/mn_frame-steps.js:118
- `renderWorkWheel` → js/main/mn_frame-steps.js:123
- `renderZoomEnhancer` → js/main/mn_frame-steps.js:116
- `renter` → js/core/maps/map-rule/mr_collision-fields.js:8 · js/core/maps/map-rule/mr_force-field.js:10 · js/core/maps/map-rule/mr_impact-field.js:8 · js/core/maps/map-rule/mr_loose-fields.js:8 · js/core/maps/map-rule/mr_nova-fields.js:10 · js/core/maps/map-rule/mr_plane-fields.js:7
- `Renter` → js/core/maps/map-rule/mr_renter.js:8
- `repaste` → js/debug/router/dr_modes.js:185
- `report` → js/core/co_event-schedule.js:74 · js/core/co_post-buffer.js:237 · js/core/co_scale.js:141 · js/core/governor/gv_gain.js:169 · js/debug/de_ai-plan.js:196 · js/debug/de_knob-master.js:117 · js/debug/de_ops-ledger.js:77 · js/debug/knob-master/km_master.js:221 · js/main/mn_veil.js:86 · js/ui/ui_bake.js:47
- `REPORT` → js/debug/ai/curve/cv_report.js:7 · js/debug/export-config/ec_report.js:11
- `REPORT_DIVE` → js/debug/ai/legend/wiki/lw_report.js:11
- `reportFill` → js/core/governor/gv_cache.js:15
- `representable` → js/core/co_scale.js:103
- `requireDouble` → js/debug/knob-master/km_select.js:77
- `RESAMPLE_MS` → js/core/render-pulse/rp_adapt.js:6 · js/core/render-pulse/rp_auto-m1.js:7
- `RESCUE_GAP_MS` → js/debug/auto-tuner/at_consts.js:10
- `RESCUE_MAX` → js/debug/auto-tuner/at_consts.js:11
- `RESCUE_RATIO` → js/debug/auto-tuner/at_consts.js:9
- `reset` → js/core/co_anim-ops.js:168 · js/core/future-cache/fc_play.js:81 · js/core/governor/gv_gain.js:143 · js/core/governor/gv_overrides.js:129 · js/core/governor/gv_registry.js:75 · js/core/governors/go_master-governor.js:36 · js/core/ms-probe/ms_read.js:16 · js/debug/de_draw-call-counter.js:67 · js/debug/de_fps-counter.js:86 · js/debug/de_fps-detail.js:133 · js/debug/de_ops-ledger.js:113 · js/debug/de_physics-counter.js:71 · js/debug/de_vsync-probe.js:217 · js/debug/piano/pi_input.js:160 · js/debug/piano/pi_physics.js:135 · js/debug/piano/pi_texture.js:117 · js/debug/profile/pr_store.js:72 · js/input/in_hotkey-map.js:36 · js/rendering/re_cull.js:64 · js/rendering/re_partial.js:228 · js/ui/ui_session-clock.js:58
- `RESET` → js/debug/auto-tuner/at_reset.js:8
- `RESET_DIVE` → js/debug/ai/legend/wiki/lw_reset.js:10
- `resetAccent` → js/debug/de_ink.js:79
- `resetAll` → js/core/governor/gv_gain.js:144 · js/core/governors/go_governor-profiles.js:60 · js/core/ms-probe/ms_read.js:20 · js/debug/de_trail-profiles.js:25 · js/debug/router/dr_layout.js:109
- `resetAllToProfile` → js/debug/router/dr_layout.js:113
- `resetAllVariables` → js/core/governor/gv_overrides.js:141
- `ResetButtonControl` → js/debug/controls/cn_reset-button.js:7
- `resetCoastPhase` → js/core/dormancy/dm_coast.js:28
- `resetCounters` → js/ui/ui_bake.js:59
- `resetGame` → js/main/boot/bt_reset.js:12
- `resetGravityPathMix` → js/physics/tick/pt_gravity.js:22
- `resetLedger` → js/core/co_que-ops.js:35 · js/core/co_render-pulse.js:302
- `resetToBase` → js/core/co_prefs-store.js:272
- `resetToZero` → js/core/governor/gv_class.js:94
- `resetView` → js/debug/selection-extras/se_state.js:21
- `resetWindow` → js/debug/fps-piano/fp_state.js:106
- `residue` → js/core/governor/gv_overrides.js:39
- `RESIDUE_DIVE` → js/debug/ai/legend/wiki/lw_residue.js:10
- `resize` → js/core/maps/ma_field-grid.js:18 · js/main/mn_viewport.js:30 · js/rendering/re_accumulator.js:62
- `resizeGripStage` → js/input/debug/down/dn_master.js:10
- `ResolutionGov` → js/core/governors/go_resolution-governor.js:26
- `resolve` → js/debug/de_button-rebind.js:62 · js/ui/maps/gui-mode/gm_map.js:45
- `RESOLVE` → js/input/maps/static/aims/am_resolve.js:6
- `resolveCoastJumps` → js/physics/tick/pt_coast.js:9
- `resolveDynamicMax` → js/core/governor/gv_dynamic-max.js:14
- `resolveVariable` → js/core/governor/gv_registry.js:48
- `REST_AFTER_MIN` → js/debug/ai/ai_templates.js:7
- `REST_DIVE` → js/debug/ai/legend/wiki/lw_rest.js:9
- `REST_SEC` → js/debug/ai/ai_templates.js:8
- `RESTITUTION` → js/entities/noon-titan/nt_consts.js:22
- `resume` → js/tuning/tu_tuning-layer.js:16
- `RETENTION` → js/debug/history/hi_store.js:11
- `retire` → js/core/maps/map-rule/mr_renter.js:134
- `revert` → js/ui/maps/gui-editor/ge_layout.js:133 · js/ui/maps/gui-editor/ge_shell.js:99
- `revertTween` → js/rendering/re_tween-renderer.js:138
- `revokes` → js/debug/de_ai-plan.js:65
- `RIGHT_COLUMN` → js/ui/maps/gui-mode/gm_groups.js:3
- `RIGHT_EDGE_RESERVE` → js/debug/de_panel-snap-guides.js:8
- `RING` → js/debug/de_fps-counter.js:4 · js/debug/de_vsync-probe.js:6 · js/debug/piano/pi_input.js:6 · js/debug/piano/pi_physics.js:6 · js/debug/piano/pi_texture.js:6 · js/debug/stats-lab/sl_util.js:11
- `Ring` → js/debug/de_stats.js:6
- `ring` → js/debug/de_stats.js:45
- `RING_FRAMES` → js/rendering/sun/su_ring-frames.js:4
- `RING_MIN_RADIUS` → js/core/co_state.js:42
- `RING_PARTICLES` → js/core/co_state.js:43
- `ringMeans` → js/debug/de_vsync-probe.js:204
- `rings` → js/debug/de_vsync-probe.js:178
- `rnd` → js/core/co_math.js:4
- `rndR` → js/core/co_math.js:5
- `ROLE_DEFAULT` → js/ui/maps/ma_page-contexts.js:36
- `ROLE_FREE` → js/ui/maps/ma_page-contexts.js:38
- `ROLE_MODE` → js/ui/maps/ma_page-contexts.js:37
- `rollWeird` → js/debug/auto-tuner/at_weird.js:35
- `ROOT` → js/debug/knob-master/km_master.js:80
- `rootGain` → js/debug/knob-master/km_master.js:209
- `ROT` → js/debug/de_slider-atlas.js:15
- `rotary` → js/debug/de_slider-atlas.js:210
- `ROTATION_EXCLUDE_KEYS` → js/debug/de_benchmark.js:70
- `ROTATION_EXCLUDE_PREFIX` → js/debug/de_benchmark.js:69
- `ROTATION_PER_SESSION` → js/debug/de_benchmark.js:80
- `rotSpeed` → js/entities/en_asteroids.js:73
- `round1` → js/debug/de_panel-style.js:61
- `roundRect` → js/debug/fps-piano/fp_paint.js:40
- `ROW_H` → js/debug/de_panel-info.js:9
- `rowOf` → js/core/maps/ma_field-grid.js:50
- `rows` → js/core/co_anim-ops.js:160 · js/debug/console-view/cv_rows.js:9 · js/debug/stats-lab/sl_rows.js:11 · js/ui/ui_update-feed.js:50
- `ROWS` → js/debug/stats-lab/sl_rows.js:8
- `ROWS_PER_TICK` → js/physics/maps/static/ma_sun-grav-map.js:7
- `ROWS_VISIBLE` → js/debug/de_button-rebind.js:7
- `rowsFor` → js/debug/fps-piano/fp_tabs.js:91
- `RULES` → js/debug/ai/carry/cy_class.js:4
- `run` → js/debug/ai/ai_shell.js:344 · js/debug/de_benchmark.js:391 · js/debug/de_button-rebind.js:69 · js/debug/de_stats-export.js:27
- `Run` → js/debug/measure/mx_run.js:69
- `RUN_DIVE` → js/debug/ai/legend/wiki/lw_run.js:9
- `runLadder` → js/debug/checks/ck_clip-probe.js:120
- `running` → js/debug/measure/mx_run.js:72
- `runPreCalc` → js/main/mn_step.js:40
- `RUNS` → js/debug/checks/ck_clip-probe.js:16
- `runtime` → js/debug/export-config/ec_report.js:29
- `rush` → js/boot/bo_paster.js:90
- `S` → js/debug/knob-master/km_page.js:88
- `SAFE_FALLBACK` → js/config/cf_config-index.js:4
- `sameAspect` → js/ui/virtual/vs_model.js:21
- `sample` → js/debug/de_fps-detail.js:97 · js/debug/de_ops-ledger.js:37 · js/debug/de_panel-arrange.js:19 · js/debug/export-config/ec_capture.js:49
- `SAMPLE_FRAMES` → js/debug/ai/ai_prime.js:15
- `SAMPLE_MAX_MS` → js/debug/ai/ai_prime.js:16
- `SAMPLE_MS` → js/debug/measure/mx_run.js:18
- `sample2` → js/core/maps/ma_field-grid.js:69
- `sampleInto` → js/physics/maps/dynamic/gravity-field/gf_gather.js:9 · js/physics/maps/static/ma_sun-grav-map.js:87
- `SAMPLES` → js/debug/de_panel-arrange.js:7
- `SatBlobs` → js/debug/de_sat-blobs.js:20
- `sats` → js/ui/maps/gui-editor/ge_sats.js:9
- `save` → js/core/co_prefs-store.js:157 · js/debug/auto-tuner/at_state.js:35 · js/debug/de_benchmark.js:212 · js/debug/knob-master/km_master.js:158 · js/debug/knob-master/km_pin.js:32 · js/input/in_hotkey-map.js:32 · js/ui/maps/gui-editor/ge_shell.js:98 · js/ui/ui_config-menu.js:106 · js/ui/ui_session-clock.js:12
- `SAVE_DEBOUNCE_MS` → js/debug/de_memos.js:5
- `SAVE_MS` → js/core/co_prefs-store.js:9
- `saveOpen` → js/debug/knob-master/km_page.js:113
- `SAVER_MAX` → js/debug/fps-piano/fp_const.js:83
- `saveSettings` → js/ui/ui_config-menu.js:111
- `say` → js/debug/ai/ai_say.js:8 · js/debug/de_status-badges.js:50 · js/debug/de_status-badges.js:142
- `Scale` → js/core/co_scale.js:35
- `SCALE_DIVE` → js/debug/ai/legend/wiki/lw_scale.js:10
- `SCALE_MAX` → js/ui/maps/ma_panel-port.js:10
- `SCALE_MIN` → js/ui/maps/ma_panel-port.js:9
- `scaled` → js/core/governors/go_master-governor.js:60
- `scaler` → js/debug/fps-piano/fp_paint.js:33
- `SCAN_INTERVAL_MS` → js/core/dormancy/dm_geom.js:3
- `scanKeys` → js/debug/profile/pr_prefs.js:37
- `scanRing` → js/physics/maps/dynamic/gravity-field/gf_gather.js:116
- `scene` → js/core/maps/map-rule/mr_maprule.js:130
- `schedule` → js/core/co_event-schedule.js:14
- `scheduleSettle` → js/main/mn_viewport.js:91
- `score` → js/debug/ai/grow/gr_plan.js:51 · js/debug/ai/grow/gr_plan.js:59 · js/debug/ai/grow/gr_plan.js:67 · js/debug/ai/grow/gr_plan.js:77 · js/debug/ai/grow/gr_plan.js:88 · js/debug/ai/grow/gr_plan.js:97
- `SCREEN_MARGIN_PX` → js/rendering/re_cull.js:37
- `SCREEN_MAX` → js/debug/fps-piano/fp_const.js:89
- `SCREEN_MIN` → js/debug/fps-piano/fp_const.js:73
- `SCREEN_RATES` → js/debug/fps-piano/fp_const.js:69
- `SCREEN_UNCAPPED` → js/debug/fps-piano/fp_const.js:99
- `ScreenGov` → js/core/governor/gv_screen.js:6
- `screenHz` → js/debug/fps-piano/fp_piano.js:69
- `screenRate` → js/debug/fps-piano/fp_screen.js:45
- `screenToWorld` → js/camera/ca_camera.js:30
- `scroll` → js/debug/knob-master/km_page.js:155 · js/debug/panel/pn_state.js:12
- `SEAM_PX_VISIBLE` → js/ui/virtual/vs_constants.js:38
- `seams` → js/ui/virtual/vs_model.js:118
- `seconds` → js/core/co_scale.js:61 · js/debug/de_graph-bake.js:35
- `secondsFor` → js/debug/de_graph-bake.js:169
- `section` → js/debug/fps-piano/fp_layout.js:132 · js/debug/knob-master/km_master.js:196 · js/debug/maps/ma_console-pages.js:22 · js/input/droplist/dl_core.js:19
- `SECTION_GAP` → js/debug/fps-piano/fp_const.js:184
- `SECTION_H` → js/debug/fps-piano/fp_const.js:187
- `SECTION_MIN_W` → js/debug/fps-piano/fp_const.js:186
- `SECTION_PAD` → js/debug/fps-piano/fp_const.js:185
- `sectionById` → js/debug/flow/fl_port.js:31 · js/debug/fps-piano/fp_port.js:44 · js/ui/virtual/vs_port.js:26
- `sectionColumns` → js/debug/fps-piano/fp_layout.js:59
- `SECTIONS` → js/core/co_mem-probe.js:18 · js/debug/flow/fl_port.js:26 · js/debug/fps-piano/fp_port.js:26 · js/debug/maps/ma_ai-templates.js:42 · js/ui/virtual/vs_constants.js:44
- `sections` → js/core/co_mem-probe.js:214 · js/debug/knob-master/km_master.js:195
- `sectionsOf` → js/debug/knob-master/km_page.js:139
- `seedExamples` → js/debug/stats-lab/sl_rows.js:94
- `SEEN` → js/ui/ui_webview-warn.js:5
- `selectedPanels` → js/debug/router/dr_selection.js:58
- `selectInRect` → js/debug/router/dr_selection.js:18
- `selection` → js/debug/router/dr_selection.js:6
- `selectionAction` → js/debug/router/dr_selection.js:64
- `selectionBand` → js/debug/router/dr_selection.js:29
- `selectionBBox` → js/debug/router/dr_selection.js:96
- `SelectionFocus` → js/ui/ui_selection-focus.js:16
- `selectionGrip` → js/debug/router/dr_selection.js:52
- `SelectionPanelExtras` → js/debug/de_selection-panel-extras.js:21
- `selectionStage` → js/input/debug/down/dn_selection.js:11
- `SelectionTool` → js/input/in_selection-tool.js:14
- `SelectionVitals` → js/debug/de_selection-vitals.js:37
- `sendToAi` → js/debug/de_check-list.js:258
- `series` → js/debug/de_graph-panel.js:54 · js/debug/de_stats.js:21 · js/debug/de_stats.js:65 · js/debug/de_vsync-probe.js:264 · js/debug/stats-lab/sl_read.js:49
- `SESSION_MS` → js/debug/de_benchmark.js:29
- `SessionClock` → js/ui/ui_session-clock.js:14
- `set` → js/core/governor/gv_gain.js:135 · js/core/governor/gv_overrides.js:66 · js/core/governor/gv_promote.js:64 · js/core/governor/gv_registry.js:74 · js/core/governor/gv_registry.js:103 · js/debug/de_draw-call-counter.js:121 · js/debug/de_memos.js:82 · js/debug/measure/mx_board.js:66 · js/heat/maps/dynamic/ma_burn-map.js:28 · js/paint/pt_painting-state.js:20 · js/rendering/re_alpha-play.js:56 · js/ui/maps/ma_page-contexts.js:296
- `setAccent` → js/debug/de_ink.js:66
- `setActiveLayers` → js/input/maps/static/aims/am_map.js:51
- `setAlphaFromDrag` → js/debug/fps-piano/fp_actions.js:82
- `setArrange` → js/ui/maps/ma_panel-port.js:78
- `setBase` → js/core/governors/go_governor-profiles.js:99
- `setBounds` → js/core/maps/ma_field-grid.js:27
- `setCap` → js/debug/measure/mx_pages.js:131
- `setCheckupFromTap` → js/debug/fps-piano/fp_actions.js:92
- `setClearCycle` → js/rendering/re_accumulator.js:270
- `setConsoleMode` → js/debug/router/dr_modes.js:139
- `setCurrent` → js/core/co_color-palette.js:95
- `setCycle` → js/debug/de_bench-schedule.js:45
- `setDpr` → js/debug/de_state.js:20 · js/rendering/re_accumulator.js:286
- `setEnabled` → js/input/maps/static/aims/am_register.js:62
- `setEven` → js/core/render-pulse/rp_red.js:74
- `setFace` → js/debug/router/dr_modes.js:46
- `setFaceName` → js/debug/router/dr_modes.js:60
- `setFade` → js/rendering/re_accumulator.js:269
- `setFillFromDrag` → js/debug/fps-piano/fp_actions.js:71
- `setFrac` → js/debug/knob-master/km_master.js:207
- `setFrameCeiling` → js/core/co_que-ops.js:22
- `setGain` → js/debug/knob-master/km_master.js:200
- `setGuiEditMode` → js/debug/router/dr_modes.js:145
- `setHz` → js/core/render-pulse/rp_checkup.js:13
- `setKey` → js/core/co_render-pulse.js:141
- `setKnobsMode` → js/debug/router/dr_modes.js:114
- `setLive` → js/ui/maps/gui-materializer/gm_shell.js:39
- `setMachine` → js/core/governor/gv_overrides.js:104
- `setMaster` → js/debug/router/dr_modes.js:13
- `setMembers` → js/ui/maps/ma_panel-port.js:72
- `setMode` → js/rendering/re_accumulator.js:279 · js/ui/maps/ma_panel-port.js:77
- `setName` → js/debug/profile/pr_store.js:26
- `setOpen` → js/ui/maps/gui-editor/ge_shell.js:135
- `setOrderPolicy` → js/core/co_que-ops.js:80
- `setPhysSpeed` → js/core/co_state.js:49
- `setProgress` → js/debug/ai/split/sp_view.js:82
- `setReal` → js/debug/knob-master/km_select.js:59
- `setRequireDouble` → js/debug/knob-master/km_select.js:78
- `setResolution` → js/core/maps/map-rule/mr_maprule.js:128
- `setRootGain` → js/debug/knob-master/km_master.js:210
- `setScale` → js/debug/console-view/cv_shell.js:94 · js/ui/maps/ma_panel-port.js:79
- `setScreenHz` → js/debug/fps-piano/fp_screen.js:85
- `setScroll` → js/debug/knob-master/km_page.js:156
- `setSettle` → js/debug/history/hi_todo.js:123
- `setSimFps` → js/debug/fps-piano/fp_temporal.js:149
- `setSlots` → js/core/co_render-pulse.js:105
- `setSource` → js/ui/virtual/vs_port.js:44
- `setStatsMode` → js/debug/router/dr_modes.js:142
- `setSubDiv` → js/debug/fps-piano/fp_temporal.js:143
- `setSunGravMult` → js/core/co_state.js:47
- `setTab` → js/debug/fps-piano/fp_piano.js:59
- `setTemporalCell` → js/debug/fps-piano/fp_temporal.js:157
- `setTimeout` → js/config/cf_config-index.js:43 · js/config/cf_config-index.js:46
- `SETTLE` → js/debug/ai/grow/gr_search.js:9 · js/debug/history/hi_todo.js:25
- `settle` → js/debug/de_ai-plan.js:107 · js/debug/de_panel-arrange.js:49
- `SETTLE_FRAMES` → js/debug/ai/ai_prime.js:14
- `SETTLE_MAX_MS` → js/debug/ai/ai_prime.js:17
- `SETTLE_MS` → js/debug/auto-tuner/at_consts.js:6
- `setTrailDepth` → js/rendering/re_accumulator.js:272
- `setUncapped` → js/debug/fps-piano/fp_screen.js:64
- `setValue` → js/core/governors/go_master-governor.js:27
- `setVisible` → js/ui/light_tuning_layer.js:76
- `setWarm` → js/core/co_anim-ops.js:66
- `sh` → js/debug/fps-piano/fp_rects.js:97
- `shadow` → js/core/future-cache/fc_shadow.js:14
- `shapeOf` → js/debug/measure/mx_maps.js:60
- `share` → js/debug/ai/ai_share.js:47
- `SHARE_DIVE` → js/debug/ai/legend/wiki/lw_share.js:9
- `sheet` → js/debug/de_stats-export.js:124 · js/debug/export-config/ec_deliver.js:70
- `shell` → js/debug/ai/ai_shell.js:10 · js/debug/console-view/cv_shell.js:7 · js/debug/router/dr_shell.js:58 · js/ui/maps/gui-editor/ge_shell.js:10 · js/ui/maps/gui-materializer/gm_shell.js:11
- `SHELL` → js/rendering/debug-renderer/dg_shell.js:9
- `shift` → js/debug/knob-master/km_select.js:55
- `SHOT_LIFE_MS` → js/entities/noon-titan/nt_consts.js:11
- `SHOT_R` → js/entities/noon-titan/nt_consts.js:9
- `SHOT_SPEED` → js/entities/noon-titan/nt_consts.js:10
- `shotCount` → js/entities/noon-titan/nt_state.js:24
- `shouldDraw` → js/core/co_render-pulse.js:159 · js/rendering/re_cull.js:70
- `shouldEmitMelt` → js/heat/he_burning-system.js:41
- `shouldPause` → js/core/governors/go_tween-governor.js:25
- `shouldProcess` → js/core/governor/gv_input.js:18
- `shouldRender` → js/core/governor/gv_render.js:33 · js/debug/panel/pn_refresh.js:20
- `shouldRenderCanvas` → js/core/governors/go_gui-governor.js:18
- `shouldTick` → js/core/governor/gv_physics.js:42
- `SHOUT_MS` → js/entities/noon-titan/nt_consts.js:15
- `SHOUTS_DYING` → js/entities/noon-titan/nt_consts.js:32
- `SHOUTS_HURT` → js/entities/noon-titan/nt_consts.js:27
- `SHOUTS_PROVOKED` → js/entities/noon-titan/nt_consts.js:37
- `SHOUTS_RAGE` → js/entities/noon-titan/nt_consts.js:42
- `show` → js/debug/de_knob-master.js:74 · js/debug/de_status-badges.js:61 · js/debug/de_status-badges.js:152 · js/debug/measure/mx_board.js:57 · js/rendering/effects/ef_nova.js:38
- `showCard` → js/debug/de_status-badges.js:8
- `showConfigErrorToast` → js/config/cf_config-index.js:37
- `showDesc` → js/debug/knob-master/km_page.js:161
- `shows` → js/debug/maps/ma_graph-pages.js:48 · js/debug/maps/ma_panel-pages.js:37
- `shrinkToBar` → js/debug/router/dr_dock.js:6
- `SIDE` → js/debug/fps-piano/fp_const.js:123
- `signal` → js/ui/maps/gui-mode/gm_map.js:38
- `signature` → js/debug/de_benchmark.js:116 · js/debug/fps-piano/fp_piano.js:35
- `SIM_DIVE` → js/debug/ai/legend/wiki/lw_sim.js:10
- `SIM_ROW_GAP` → js/debug/fps-piano/fp_const.js:152
- `SIM_STRIP_H` → js/debug/fps-piano/fp_const.js:151
- `SIM_STRIP_Y` → js/debug/fps-piano/fp_const.js:150
- `simBlockH` → js/debug/fps-piano/fp_const.js:167
- `simCell` → js/debug/fps-piano/fp_rects.js:71
- `simCount` → js/debug/fps-piano/fp_const.js:180
- `simGeom` → js/debug/fps-piano/fp_rects.js:59
- `simGrid` → js/debug/fps-piano/fp_const.js:159
- `simRate` → js/core/governors/go_gui-governor.js:15
- `simRects` → js/debug/fps-piano/fp_rects.js:113
- `SIMULATION` → js/core/co_quality-ladder.js:7
- `size` → js/core/co_event-schedule.js:61 · js/debug/history/hi_store.js:117 · js/debug/knob-master/km_select.js:125
- `SIZES` → js/ui/maps/gui-editor/ge_util.js:39
- `skip` → js/debug/de_ai-plan.js:145 · js/physics/tick/pt_phase.js:28
- `SKIP_KEYS` → js/debug/de_benchmark.js:92
- `SKIP_KEYS_LIST` → js/debug/de_benchmark.js:43
- `sliceAxis` → js/ui/virtual/vs_model.js:147
- `slideMs` → js/ui/ui_update-feed.js:26
- `slider` → js/debug/console-view/cv_slider.js:5 · js/main/mn_dom.js:9
- `SLIDER_H` → js/debug/controls/cn_metrics.js:9 · js/debug/fps-piano/fp_const.js:195
- `SLIDER_PAD` → js/debug/panel-master/pm_metrics.js:5
- `SLIDER_THUMB_R` → js/debug/controls/cn_metrics.js:10
- `SLIDER_W` → js/debug/panel-master/pm_metrics.js:4
- `SliderAtlas` → js/debug/de_slider-atlas.js:182
- `SliderControl` → js/debug/controls/cn_slider.js:8
- `sliderTo` → js/debug/fps-piano/fp_input.js:16
- `sliderTop` → js/debug/fps-piano/fp_screen.js:22
- `SLOP` → js/debug/knob-master/km_input.js:35
- `slotAngle` → js/ui/ui_sun-spread.js:9
- `slotOf` → js/core/co_render-pulse.js:89
- `slots` → js/core/co_render-pulse.js:68
- `slotState` → js/debug/fps-piano/fp_stats.js:13
- `slowFactor` → js/core/governors/go_gui-governor.js:12
- `SMOOTH` → js/debug/ai/curve/cv_smooth.js:5
- `SMOOTH_DIVE` → js/debug/ai/legend/wiki/lw_smooth.js:10
- `SNAP_THRESHOLD` → js/debug/de_panel-snap-guides.js:11
- `snapshot` → js/debug/export-config/ec_report.js:73 · js/debug/flow/fl_model.js:176 · js/debug/flow/fl_port.js:82
- `snapshotLayout` → js/debug/router/dr_layout.js:13
- `SNOOZE_MS` → js/ui/ui_session-clock.js:7
- `SOFT` → js/physics/maps/dynamic/gravity-field/gf_consts.js:3
- `SOFT_PLANET` → js/debug/de_trajectory-preview.js:10
- `SOFT_SUN` → js/debug/de_trajectory-preview.js:9
- `solarTentacles` → js/core/co_state.js:20
- `solveSprings` → js/physics/tick/pt_springs.js:8
- `sorted` → js/debug/history/hi_store.js:109
- `source` → js/core/co_mem-probe.js:145 · js/ui/virtual/vs_port.js:45
- `SOURCE_SIZE` → js/ui/ui_zoom-enhancer.js:11
- `SOURCE_STAMP` → js/core/co_scale.js:29
- `sourceMenu` → js/debug/stats-lab/sl_sources.js:23
- `sources` → js/core/co_scale.js:38
- `SOURCES` → js/debug/stats-lab/sl_sources.js:6
- `spacing` → js/core/render-pulse/rp_red.js:57
- `SPAN_MULT` → js/rendering/re_sun-bake.js:17
- `spareAvg` → js/core/co_render-pulse.js:230
- `spareMs` → js/core/co_render-pulse.js:223
- `spawn` → js/rendering/effects/ef_nova.js:40
- `SPAWN_DIVE` → js/debug/ai/legend/wiki/lw_spawn.js:10
- `spawnAsteroid` → js/entities/en_asteroids.js:59
- `spawnPlanet` → js/ui/ui_overlays.js:41
- `spawnRing` → js/physics/ph_creation.js:123
- `SPEC` → js/debug/de_ai-plan.js:7
- `SPECIALS` → js/input/in_virtual-keyboard.js:17
- `speed` → js/debug/de_selection-vitals.js:47
- `SPEED_HUNT` → js/entities/noon-titan/nt_consts.js:5
- `SPEED_MAX` → js/core/co_state.js:41
- `SPEED_RAGE` → js/entities/noon-titan/nt_consts.js:6
- `spend` → js/core/co_post-buffer.js:184
- `SPIKE_MS` → js/core/governors/go_resolution-governor.js:15
- `splat` → js/core/maps/ma_field-grid.js:65
- `splice` → js/core/future-cache/fc_splice.js:4
- `spliceBodyIntoFuture` → js/core/future-cache/fc_splice.js:5
- `split` → js/debug/ai/ai_split.js:14
- `SPLIT_DIVE` → js/debug/ai/legend/wiki/lw_split.js:8
- `splitChangedBodies` → js/physics/tick/pt_split.js:9
- `splitDeadParticles` → js/physics/ph_creation.js:161
- `splitPrefs` → js/debug/ai/carry/cy_class.js:40
- `splitR2` → js/physics/maps/dynamic/gravity-field/gf_gather.js:33
- `SplitView` → js/debug/ai/split/sp_view.js:22
- `SPRAY_COUNT` → js/paint/pt_painting-state.js:5
- `sprayCount` → js/paint/pt_painting-state.js:49
- `sprayRadius` → js/paint/pt_painting-state.js:48
- `SPREAD_RADII` → js/paint/pt_painting-state.js:4
- `springView` → js/physics/tick/pt_view.js:9
- `SPRITE_SIZE` → js/rendering/effects/ef_ash-overlay.js:8
- `spriteMB` → js/rendering/re_dot-atlas.js:26
- `stackMax` → js/ui/ui_update-feed.js:24
- `stage2Enabled` → js/core/dormancy/dm_coast.js:8
- `stageCanvas` → js/rendering/re_accumulator.js:83
- `stageCtx` → js/rendering/re_accumulator.js:82
- `STAGGER_MS` → js/ui/ui_update-pop.js:13
- `stale` → js/debug/de_ops-ledger.js:47
- `staleIf` → js/physics/tick/pt_split.js:32
- `stamp` → js/debug/ai/ai_stamp.js:9 · js/debug/maps/ma_ai-templates.js:27 · js/rendering/re_pixel-verse.js:52
- `STAMP_DIVE` → js/debug/ai/legend/wiki/lw_stamp.js:10
- `stampable` → js/debug/de_bench-schedule.js:60
- `stampTsv` → js/debug/de_stats-export.js:71
- `STAND_DOWN` → js/ui/maps/gui-materializer/gm_util.js:28
- `STANDARD_MIN` → js/debug/fps-piano/fp_const.js:84
- `star` → js/core/co_scale.js:85
- `STARS` → js/rendering/effects-module/em_stars.js:4
- `STARS_DIVE` → js/debug/ai/legend/wiki/lw_stars.js:10
- `start` → js/debug/ai/touch/tc_routes.js:47 · js/debug/auto-tuner/at_state.js:49 · js/ui/ui_warmup-flow.js:17
- `startHold` → js/buttons/bu_button-registry.js:25
- `starved` → js/core/co_post-buffer.js:218
- `starvedAge` → js/core/co_render-pulse.js:86
- `StatCharts` → js/debug/de_stat-charts.js:137
- `state` → js/core/co_state.js:4 · js/core/future-cache/fc_state.js:5 · js/debug/piano/pi_texture.js:72 · js/debug/work-wheel/ww_state.js:4 · js/input/debug/id_state.js:7 · js/input/droplist/dl_camera.js:45 · js/input/droplist/dl_camera.js:51 · js/input/droplist/dl_camera.js:57 · js/input/droplist/dl_camera.js:63 · js/input/droplist/dl_camera.js:77 · js/input/droplist/dl_camera.js:87 · js/input/droplist/dl_debug.js:40 · js/input/droplist/dl_debug.js:56 · js/input/droplist/dl_debug.js:64 · js/input/droplist/dl_painting.js:13 · js/input/droplist/dl_render-path.js:27 · js/input/droplist/dl_stats.js:29 · js/input/droplist/dl_system.js:49 · js/input/droplist/dl_system.js:65 · js/input/droplist/dl_system.js:79 · js/input/droplist/dl_system.js:98 · js/input/droplist/dl_system.js:122 · js/input/droplist/dl_system.js:128 · js/input/droplist/dl_system.js:134 · js/input/droplist/dl_system.js:140 · js/input/droplist/dl_system.js:146 · js/input/droplist/dl_system.js:236 · js/input/droplist/dl_system.js:268 · js/input/in_key-health.js:45
- `STATE` → js/core/dormancy/dm_state.js:3 · js/debug/auto-tuner/at_state.js:7 · js/debug/panel/pn_state.js:3 · js/debug/selection-extras/se_state.js:6 · js/entities/noon-titan/nt_state.js:5 · js/physics/maps/dynamic/gravity-field/gf_state.js:8 · js/rendering/effects-module/em_state.js:5 · js/ui/maps/menubar/mb_state.js:5
- `StateCache` → js/core/co_state-cache.js:6
- `stats` → js/core/co_gate.js:36 · js/core/co_que-ops.js:91 · js/core/ms-probe/ms_record.js:40 · js/debug/ai/ai_stats.js:10 · js/debug/fps-piano/fp_stats.js:20 · js/debug/history/hi_store.js:150 · js/debug/history/hi_todo.js:164 · js/debug/measure/mx_pages.js:220 · js/ui/maps/ma_knob-list.js:22
- `Stats` → js/debug/de_stats.js:41
- `StatsEditor` → js/debug/de_stats-editor.js:83
- `StatsExport` → js/debug/de_stats-export.js:14
- `StatsLab` → js/debug/de_stats-lab.js:21
- `status` → js/debug/de_bench-schedule.js:76 · js/debug/measure/mx_run.js:216 · js/paint/pt_painting-state.js:52
- `step` → js/boot/bo_paster.js:79 · js/core/governor/gv_physics.js:19 · js/debug/console-view/cv_rows.js:77 · js/main/mn_veil.js:56 · js/ui/ui_update-pop.js:117
- `STEP` → js/debug/auto-tuner/at_step.js:8 · js/rendering/re_alpha-play.js:20
- `steps` → js/debug/de_ghost-view.js:14
- `stop` → js/debug/ai/touch/tc_routes.js:58 · js/debug/auto-tuner/at_state.js:58 · js/debug/de_benchmark.js:108
- `STOP_DIVE` → js/debug/ai/legend/wiki/lw_stop.js:9
- `STOP_EPS` → js/debug/de_panel-arrange.js:9
- `STORAGE_KEY` → js/debug/auto-tuner/at_consts.js:3 · js/debug/de_benchmark.js:15
- `STORE_KEY` → js/debug/de_memos.js:4
- `stride` → js/core/render-pulse/rp_adapt.js:33 · js/debug/de_ghost-view.js:15
- `STRIP_H` → js/debug/knob-master/km_page.js:75
- `stripePlan` → js/ui/virtual/vs_model.js:93
- `SUB_DIVS` → js/debug/fps-piano/fp_const.js:35
- `SUB_MIN_W` → js/debug/fps-piano/fp_const.js:153
- `subCells` → js/debug/fps-piano/fp_rects.js:92
- `subDiv` → js/debug/fps-piano/fp_temporal.js:24
- `subGrid` → js/debug/fps-piano/fp_const.js:54
- `SUBJECTS` → js/core/que-ops/qo_config.js:23 · js/debug/de_benchmark.js:46
- `subPixelMetres` → js/core/co_scale.js:64
- `substepLabel` → js/core/governor/gv_physics.js:64
- `substeps` → js/core/governor/gv_physics.js:23
- `subtract` → js/core/governor/gv_class.js:81
- `sumCost` → js/boot/bo_paster.js:201
- `summarize` → js/debug/ai/touch/tc_probe.js:92
- `summary` → js/debug/de_stats.js:27 · js/debug/de_stats.js:67 · js/debug/profile/pr_store.js:55
- `SUMMARY` → js/debug/panel/pn_summary.js:5
- `summaryExtra` → js/debug/panel/pn_summary.js:40
- `summaryLabel` → js/debug/panel/pn_summary.js:27
- `summaryValue` → js/debug/de_graph-panel.js:65 · js/debug/panel/pn_summary.js:6
- `SUN` → js/core/co_state.js:19
- `SUN_TAP_SLOP` → js/input/in_selection-tool.js:7
- `SunAtlas` → js/rendering/re_sun-atlas.js:67
- `SunBake` → js/rendering/re_sun-bake.js:26
- `sunDist` → js/debug/de_selection-vitals.js:48
- `SunGravMap` → js/physics/maps/static/ma_sun-grav-map.js:9
- `sunGravMult` → js/core/co_state.js:67
- `sunIncluded` → js/input/in_selection-tool.js:26
- `SunKnobs` → js/rendering/sun/su_knobs.js:8
- `SunModule` → js/rendering/re_sun.js:21
- `SunSpread` → js/ui/ui_sun-spread.js:4
- `sunTag` → js/debug/de_selection-vitals.js:49
- `SURFACE` → js/debug/knob-manual/km_surface.js:3
- `suspend` → js/tuning/tu_tuning-layer.js:11
- `sw` → js/debug/fps-piano/fp_rects.js:96
- `SWATCH` → js/debug/ai/ai_ink.js:20
- `SWEEP_DIVE` → js/debug/ai/legend/wiki/lw_sweep.js:10
- `SWEEP_FRAMES` → js/debug/ai/hello/he_sweep.js:10
- `SWEEP_MAX_MS` → js/debug/ai/hello/he_sweep.js:11
- `SWEEP_SETTLE` → js/debug/ai/hello/he_sweep.js:9
- `SWEEP_STEPS` → js/debug/fps-piano/fp_board.js:26
- `SWIPE_PX` → js/input/debug/id_util.js:24
- `switchMs` → js/ui/maps/gui-editor/ge_shell.js:186
- `sx` → js/ui/virtual/vs_model.js:64
- `SYM` → js/debug/de_ai-plan.js:4
- `sync` → js/debug/console-view/cv_sync.js:6 · js/debug/console-view/cv_sync.js:40 · js/rendering/re_noise-mask.js:235
- `syncAims` → js/input/debug/down/dn_claim.js:37
- `syncDebugDial` → js/input/droplist/dl_debug.js:23
- `syncDebugPanels` → js/input/in_aims.js:53
- `syncFromPulse` → js/debug/fps-piano/fp_temporal.js:88
- `syncGraphPanels` → js/debug/router/dr_data.js:88
- `syncRenderScale` → js/main/mn_viewport.js:101
- `syncSelectionPanel` → js/debug/router/dr_data.js:114
- `SYNTHETIC` → js/core/governor/gv_gain.js:90
- `system` → js/ui/ui_update-feed.js:115
- `SYSTEMS` → js/debug/knob-manual/km_systems.js:3
- `TAB` → js/debug/ai/bytes/by_map.js:56 · js/debug/de_stats-export.js:7
- `tab` → js/debug/fps-piano/fp_piano.js:57
- `TAB_H` → js/ui/maps/menubar/mb_metrics.js:4
- `TAB_ROW_H` → js/debug/fps-piano/fp_const.js:225
- `tabGeom` → js/debug/fps-piano/fp_tabs.js:44
- `tabIndex` → js/debug/fps-piano/fp_tabs.js:35
- `tabs` → js/debug/fps-piano/fp_piano.js:58
- `TABS` → js/debug/fps-piano/fp_tabs.js:28
- `tally` → js/input/in_key-health.js:114
- `tap` → js/input/maps/static/aims/am_register.js:49
- `TAP_MS` → js/input/in_keyboard.js:12 · js/input/maps/static/aims/am_state.js:13
- `TAP_SLOP` → js/debug/fps-piano/fp_const.js:242
- `TARGET_FPS` → js/debug/de_benchmark.js:34
- `TARGET_RATIO` → js/debug/de_benchmark.js:33
- `targetAhead` → js/core/governor/gv_cache.js:25
- `targetFps` → js/core/governor/gv_screen.js:133
- `targetRow` → js/debug/de_stats-editor.js:85
- `TAU` → js/debug/de_stat-charts.js:6
- `TEMPLATE` → js/debug/maps/ma_ai-templates.js:39
- `TEMPLATE_DIVE` → js/debug/ai/legend/wiki/lw_template.js:9
- `templates` → js/debug/ai/ai_templates.js:12
- `TEMPLATES` → js/debug/maps/ma_ai-templates.js:31
- `TENT_LOOP_TICKS` → js/rendering/sun/su_tentacle-loop.js:7
- `tentacles` → js/rendering/sun/su_knobs.js:17
- `tentacleSpan` → js/rendering/sun/su_tentacle-loop.js:51
- `test` → js/input/maps/static/aims/am_debug.js:63
- `tests` → js/debug/ai/bytes/by_codec.js:143
- `TESTS` → js/debug/de_bench-schedule.js:8
- `TetrisFan` → js/debug/de_tetris-fan.js:32
- `text` → js/debug/de_stats-export.js:78 · js/debug/export-config/ec_report.js:104
- `TEXT_CSS` → js/ui/ui_update-pop.js:7
- `TexturePiano` → js/debug/piano/pi_texture.js:40
- `thaw` → js/core/governor/gv_screen.js:129
- `threw` → js/debug/de_ai-plan.js:154
- `THROTTLE_VOID` → js/debug/ai/ai_prime.js:44
- `THROTTLE_WARN` → js/debug/ai/ai_prime.js:43
- `THUMB_H` → js/debug/de_master-slider-renderer.js:7 · js/debug/panel-master/pm_metrics.js:6
- `tick` → js/boot/bo_paster.js:95 · js/camera/ca_camera.js:20 · js/core/dormancy/dm_tick.js:8 · js/core/governor/gv_render.js:25 · js/core/governor/gv_screen.js:38 · js/core/governors/go_resolution-governor.js:51 · js/core/maps/map-rule/mr_body-fields.js:32 · js/core/render-pulse/rp_red.js:99 · js/debug/de_button-rebind.js:88 · js/debug/de_fps-counter.js:40 · js/debug/de_stats.js:53 · js/entities/en_asteroids.js:8 · js/entities/noon-titan/nt_tick.js:8 · js/input/maps/static/ma_aims-profiles.js:18 · js/input/maps/static/ma_aims-profiles.js:45 · js/input/maps/static/ma_aims-profiles.js:67 · js/ui/maps/gui-materializer/gm_tick.js:18 · js/ui/maps/gui-mode/gm_map.js:69
- `TICK` → js/core/dormancy/dm_tick.js:7 · js/entities/noon-titan/nt_tick.js:6
- `TICK_MS` → js/debug/profile/pr_store.js:5 · js/input/in_keyboard.js:11
- `tickBodies` → js/physics/ph_tick.js:34
- `tickedLabel` → js/core/governor/gv_physics.js:59
- `TICKER_H` → js/debug/selection-extras/se_metrics.js:4
- `tickLife` → js/rendering/effects/ef_nova.js:85
- `tickLoose` → js/physics/tick/pt_loose.js:17
- `tickPost` → js/core/co_que-ops.js:16
- `tier` → js/core/co_quality-ladder.js:16
- `tierCount` → js/debug/de_benchmark.js:388
- `TIERS` → js/debug/de_benchmark.js:19
- `TILE_H` → js/ui/light_tuning_layer.js:40
- `TILE_W` → js/ui/light_tuning_layer.js:39
- `tileAt` → js/ui/light_tuning_layer.js:52
- `timeScale` → js/core/governor/gv_physics.js:30
- `TITAN_R` → js/entities/noon-titan/nt_consts.js:7
- `TITLE_BAR_H` → js/input/debug/down/dn_controls.js:7
- `TITLE_ROW_H` → js/debug/fps-piano/fp_const.js:113
- `titleH` → js/debug/fps-piano/fp_const.js:228
- `toCanvas` → js/input/debug/down/dn_knobs.js:70
- `todo` → js/debug/ai/ai_todo.js:21
- `TODO_DIVE` → js/debug/ai/legend/wiki/lw_todo.js:10
- `TodoBank` → js/debug/history/hi_todo.js:43
- `toggle` → js/core/render-pulse/rp_adapt.js:54 · js/core/render-pulse/rp_auto-m1.js:87 · js/core/render-pulse/rp_red.js:93 · js/debug/ai/ai_shell.js:26 · js/debug/ai/legend/lg_view.js:52 · js/debug/ai/split/sp_view.js:59 · js/debug/auto-tuner/at_state.js:47 · js/debug/de_check-list.js:62 · js/debug/de_map-overlays.js:25 · js/debug/de_panel-info.js:24 · js/debug/de_tetris-fan.js:49 · js/debug/fps-piano/fp_piano.js:93 · js/debug/history/hi_todo.js:88 · js/debug/knob-master/km_page.js:169 · js/debug/knob-master/km_pin.js:64 · js/debug/knob-master/km_probe.js:71 · js/input/debug/down/dn_blobs.js:24 · js/input/in_selection-tool.js:40 · js/paint/pt_painting-state.js:15 · js/ui/light_tuning_layer.js:75 · js/ui/maps/ma_page-contexts.js:302 · js/ui/ui_config-menu.js:95 · js/ui/ui_zoom-enhancer.js:39
- `toggleAll` → js/debug/router/dr_modes.js:19
- `toggleAuto` → js/debug/fps-piano/fp_screen.js:93
- `toggleAutomate` → js/input/maps/static/ma_aims-edge.js:49
- `toggleCtrl` → js/debug/de_knob-master.js:108
- `toggleDirection` → js/debug/selection-extras/se_state.js:28
- `toggleDoubleClick` → js/debug/de_knob-master.js:101
- `toggleEven` → js/core/render-pulse/rp_red.js:80
- `toggleEye` → js/debug/selection-extras/se_state.js:12
- `toggleGridSnap` → js/debug/router/dr_layout.js:129
- `toggleKey` → js/core/co_render-pulse.js:135
- `toggleMinimize` → js/debug/panel/pn_state.js:53
- `toggleMinOrientation` → js/debug/panel/pn_state.js:45
- `toggleMode` → js/debug/console-view/cv_sync.js:20
- `togglePause` → js/core/co_state.js:55
- `togglePauseWhilePainting` → js/paint/pt_painting-state.js:28
- `togglePin` → js/debug/panel/pn_state.js:34
- `toggleSection` → js/debug/panel/pn_state.js:4
- `toggleShift` → js/debug/de_knob-master.js:107
- `toggleShowMap` → js/input/in_aims.js:30
- `toggleSpray` → js/paint/pt_painting-state.js:37
- `toggleVirtual` → js/debug/knob-master/km_select.js:66
- `toPanelSpace` → js/ui/maps/ma_panel-port.js:162
- `topAvg` → js/core/ms-probe/ms_read.js:33
- `topLabel` → js/core/ms-probe/ms_read.js:42
- `topShares` → js/debug/piano/pi_core.js:114
- `tossed` → js/debug/de_ops-ledger.js:45
- `toString` → js/core/co_version.js:71
- `total` → js/boot/bo_paster.js:183 · js/debug/de_physics-counter.js:65 · js/debug/de_status-badges.js:37
- `totalBytes` → js/core/co_atlas-ledger.js:36
- `totalCoalesced` → js/core/co_que-ops.js:83
- `totalCompleted` → js/core/co_que-ops.js:87
- `totalEnqueued` → js/core/co_que-ops.js:86
- `totalExpired` → js/core/co_que-ops.js:84
- `totalFailed` → js/core/co_que-ops.js:89
- `totalMB` → js/core/co_atlas-ledger.js:42 · js/core/co_mem-probe.js:215
- `totalMs` → js/main/mn_veil.js:78
- `totalStale` → js/core/co_que-ops.js:85
- `totalTossed` → js/core/co_que-ops.js:88
- `touch` → js/debug/ai/ai_touch.js:27
- `TOUCH_DIVE` → js/debug/ai/legend/wiki/lw_touch.js:10
- `TouchProbe` → js/debug/ai/touch/tc_probe.js:60
- `TouchRoutes` → js/debug/ai/touch/tc_routes.js:37
- `TP_GUI` → js/debug/maps/ai-templates/tp_gui.js:20
- `TP_INPUT` → js/debug/maps/ai-templates/tp_input.js:18
- `TP_PHYSICS` → js/debug/maps/ai-templates/tp_physics.js:12
- `TP_RENDER` → js/debug/maps/ai-templates/tp_render.js:27
- `TP_SYSTEM` → js/debug/maps/ai-templates/tp_system.js:13
- `tracked` → js/debug/ai/ai_bytes.js:40
- `Trackpad` → js/input/maps/static/ma_aims-profiles.js:7
- `TRAIL` → js/debug/fps-piano/fp_const.js:4
- `TRAIL_PROFILES` → js/debug/de_trail-profiles.js:5
- `TrailGov` → js/core/governor/gv_trail.js:6
- `TrailProfiles` → js/debug/de_trail-profiles.js:14
- `TrajectoryPreview` → js/debug/de_trajectory-preview.js:12
- `TRAY` → js/debug/ai/share/sh_tray.js:28
- `tree` → js/debug/ai/ai_tree.js:7
- `TREE_DIVE` → js/debug/ai/legend/wiki/lw_tree.js:9
- `TRIAL` → js/debug/auto-tuner/at_trial.js:6
- `TRIES` → js/debug/ai/touch/tc_probe.js:34
- `trigger` → js/debug/export-config/ec_triggers.js:27 · js/debug/export-config/ec_triggers.js:28
- `triggerCapture` → js/debug/export-config/ec_triggers.js:9 · js/debug/export-config/ec_triggers.js:10
- `triggerDownload` → js/debug/export-config/ec_triggers.js:39 · js/debug/export-config/ec_triggers.js:40
- `triggerFull` → js/debug/export-config/ec_triggers.js:33 · js/debug/export-config/ec_triggers.js:34
- `TRIGGERS` → js/debug/export-config/ec_triggers.js:6
- `triggerShake` → js/core/co_state.js:60
- `triggerSheet` → js/debug/export-config/ec_triggers.js:19 · js/debug/export-config/ec_triggers.js:20
- `tToHz` → js/debug/fps-piano/fp_screen.js:113
- `tunableKeys` → js/debug/de_benchmark.js:298
- `TuningLayer` → js/tuning/tu_tuning-layer.js:7
- `turn` → js/debug/maps/ma_console-pages.js:35 · js/debug/maps/ma_graph-pages.js:57 · js/debug/maps/ma_panel-pages.js:46
- `TWEEN` → js/core/co_quality-ladder.js:5
- `tweenable` → js/core/co_quality-ladder.js:32
- `TweenGovernor` → js/core/governors/go_tween-governor.js:4
- `tweenPct` → js/debug/piano/pi_texture.js:92
- `TweenRenderer` → js/rendering/re_tween-renderer.js:3
- `ty` → js/debug/fps-piano/fp_layout.js:130
- `ua` → js/debug/de_stats-export.js:23 · js/debug/export-config/ec_report.js:69
- `uiEl` → js/main/mn_dom.js:8
- `unanchoredCount` → js/core/ms-probe/ms_anchor.js:19
- `unbind` → js/debug/de_button-rebind.js:205 · js/input/in_hotkey-map.js:58 · js/input/in_keyboard.js:135
- `unbindKeys` → js/debug/de_knob-master.js:62
- `UNDER_K` → js/core/governors/go_resolution-governor.js:10
- `undo` → js/core/governor/gv_overrides.js:30 · js/debug/router/dr_layout.js:56
- `undoLayout` → js/debug/router/dr_layout.js:40
- `UNITS` → js/debug/de_stats-editor.js:15
- `unmount` → js/debug/measure/mx_board.js:89
- `unpin` → js/debug/panel/pn_state.js:28
- `unregister` → js/core/co_anim-ops.js:77 · js/core/governors/go_master-governor.js:15 · js/input/maps/static/aims/am_map.js:23
- `unspliceBody` → js/core/future-cache/fc_splice.js:31
- `up` → js/debug/knob-master/km_input.js:81 · js/input/debug/id_up.js:14 · js/input/maps/static/aims/am_state.js:59
- `UP_MS` → js/core/governors/go_resolution-governor.js:12
- `update` → js/core/governor/gv_physics.js:75 · js/debug/de_trajectory-preview.js:46 · js/debug/selection-extras/se_update.js:10 · js/heat/maps/dynamic/ma_burn-map.js:65 · js/input/in_selection-tool.js:171 · js/paint/pt_painting-button.js:18 · js/physics/maps/dynamic/gravity-field/gf_update.js:12 · js/physics/maps/static/ma_sun-grav-map.js:56
- `UPDATE` → js/debug/selection-extras/se_update.js:8 · js/physics/maps/dynamic/gravity-field/gf_update.js:10
- `updateBodyHeat` → js/heat/he_burning-system.js:15
- `updateBounds` → js/input/maps/static/aims/am_map.js:16
- `updateBurningPhysics` → js/rendering/effects/ef_burning-particles.js:58
- `updateCOM` → js/physics/tick/pt_integrate.js:9
- `updateConfig` → js/core/co_que-ops.js:53
- `updateCount` → js/ui/ui_overlays.js:35
- `updateData` → js/debug/router/dr_data.js:48
- `UpdateFeed` → js/ui/ui_update-feed.js:41
- `updateFPS` → js/ui/ui_overlays.js:18
- `updateMetrics` → js/ui/ui_config-menu.js:127
- `UpdatePop` → js/ui/ui_update-pop.js:202
- `updateRow` → js/debug/stats-lab/sl_rows.js:32
- `used` → js/debug/piano/pi_input.js:80
- `user` → js/ui/ui_update-feed.js:116
- `V` → js/debug/de_slider-atlas.js:13
- `value` → js/core/governor/gv_class.js:178 · js/core/governor/gv_overrides.js:184 · js/core/governor/gv_overrides.js:185 · js/core/governors/go_master-governor.js:41 · js/debug/knob-master/km_catalog.js:125 · js/ui/maps/ma_knob-list.js:113
- `VALUE_W` → js/debug/fps-piano/fp_const.js:194
- `valueLabel` → js/ui/maps/ma_knob-list.js:115
- `vec` → js/input/droplist/dl_core.js:125
- `VERB` → js/debug/ai/ai_util.js:105
- `VERBS` → js/debug/ai/ai_util.js:32
- `VERDICT` → js/debug/ai/history/hs_panel.js:16
- `verdict` → js/debug/de_vsync-probe.js:228 · js/debug/work-wheel/ww_knobs.js:31
- `VERDICT_MARK` → js/debug/ai/ai_touch.js:25
- `VERDICT_RESERVE` → js/debug/de_benchmark.js:30
- `VERDICTS` → js/debug/history/hi_todo.js:32
- `verify` → js/debug/history/hi_todo.js:71 · js/ui/virtual/vs_model.js:176
- `VERSION` → js/core/co_version.js:35
- `version` → js/debug/history/hi_store.js:118
- `VERSION_DATE` → js/core/co_version.js:54
- `VERSION_DIVE` → js/debug/ai/legend/wiki/lw_version.js:10
- `VERSION_ERA` → js/core/co_version.js:21
- `VERSION_FULL` → js/core/co_version.js:40
- `VERSION_LINEAGE` → js/core/co_version.js:27
- `VERSION_MAJOR` → js/core/co_version.js:22
- `VERSION_MOTTO` → js/core/co_version.js:12
- `VERSION_NAME` → js/core/co_version.js:4
- `VERSION_ORDINAL` → js/core/co_version.js:43
- `VERSION_PAD` → js/core/co_version.js:24
- `VERSION_PUBLIC` → js/core/co_version.js:20
- `VERSION_SERIAL` → js/core/co_version.js:23
- `VERSION_STAGE` → js/core/co_version.js:19
- `VERSION_TITLE` → js/core/co_version.js:11
- `VersionInfo` → js/core/co_version.js:56
- `vertical` → js/debug/de_slider-atlas.js:209
- `VIEW_MS_DEFAULT` → js/ui/maps/gui-editor/ge_util.js:41
- `VIEW_MS_MIN` → js/ui/maps/gui-editor/ge_util.js:42
- `VIEW_RATES` → js/ui/maps/gui-editor/ge_util.js:43
- `VIEW_ZOOM_MAX` → js/input/in_ui.js:14
- `VIEW_ZOOM_MIN` → js/input/in_ui.js:13
- `viewport` → js/debug/fps-piano/fp_state.js:56 · js/input/debug/down/dn_knobs.js:60
- `viewportChanged` → js/debug/fps-piano/fp_state.js:45
- `viewportSettled` → js/main/mn_viewport.js:74
- `virtualFps` → js/debug/fps-piano/fp_piano.js:68
- `VirtualKeyboard` → js/input/in_virtual-keyboard.js:86
- `virtualOn` → js/debug/knob-master/km_select.js:72
- `VirtualPort` → js/ui/virtual/vs_port.js:37
- `VirtualScreen` → js/ui/virtual/vs_model.js:193
- `visible` → js/ui/light_tuning_layer.js:74
- `VISUAL_HINT` → js/debug/ai/grow/gr_plan.js:165
- `voiceList` → js/debug/ai/learn/ma_ai-voices.js:43
- `voiceRender` → js/debug/ai/learn/ma_ai-voices.js:50
- `VS_HZ` → js/ui/virtual/vs_constants.js:39
- `VsyncProbe` → js/debug/de_vsync-probe.js:8
- `vx` → js/entities/noon-titan/nt_tick.js:135
- `vy` → js/entities/noon-titan/nt_tick.js:136
- `w` → js/debug/fps-piano/fp_const.js:164 · js/debug/fps-piano/fp_const.js:207 · js/ui/maps/gui-editor/ge_io.js:18
- `waiting` → js/debug/de_status-badges.js:38
- `wake` → js/core/dormancy/dm_tick.js:21
- `wakeNearbyBodies` → js/heat/he_burning-system.js:88
- `wakeTick` → js/core/dormancy/dm_state.js:15
- `WARM_DIVE` → js/debug/ai/legend/wiki/lw_warm.js:9
- `WarmupFlow` → js/ui/ui_warmup-flow.js:14
- `warn` → js/ui/ui_update-feed.js:118
- `watchScene` → js/core/maps/map-rule/mr_maprule.js:132
- `WebViewWarn` → js/ui/ui_webview-warn.js:7
- `WEIRD` → js/debug/auto-tuner/at_weird.js:6
- `WEIRD_EVERY` → js/debug/auto-tuner/at_consts.js:21
- `WEIRD_RANGES` → js/debug/auto-tuner/at_consts.js:22
- `WEIRD_VARS` → js/debug/auto-tuner/at_consts.js:20
- `WHERE` → js/debug/ai/share/sh_where.js:4
- `why` → js/input/in_key-health.js:80
- `whyNotRemovable` → js/ui/maps/ma_page-contexts.js:228
- `WIDE_BTN_GAP` → js/debug/controls/cn_wide-button.js:8
- `WIDE_BTN_H` → js/debug/controls/cn_wide-button.js:7
- `WideButtonControl` → js/debug/controls/cn_wide-button.js:10
- `widgets` → js/ui/maps/gui-editor/ge_widgets.js:11 · js/ui/maps/gui-materializer/gm_widgets.js:14
- `WIN_MIN_H` → js/debug/fps-piano/fp_const.js:121
- `WIN_MIN_W` → js/debug/fps-piano/fp_const.js:120
- `WINDOW` → js/core/ms-probe/ms_entry.js:3
- `window` → js/core/render-pulse/rp_adapt.js:34
- `WINDOWS` → js/core/render-pulse/rp_adapt.js:5 · js/core/render-pulse/rp_auto-m1.js:6
- `wipe` → js/core/maps/map-rule/mr_renter.js:200
- `WITNESS` → js/core/dormancy/dm_witness.js:9
- `wob` → js/rendering/effects/ef_nova.js:144
- `WorkWheel` → js/debug/de_work-wheel.js:26
- `workWheelStage` → js/input/debug/down/dn_global.js:10
- `world` → js/debug/ai/ai_history.js:50 · js/debug/ai/ai_world.js:23
- `WORLD_STEPS` → js/main/mn_boot.js:66
- `worldToScreen` → js/camera/ca_camera.js:38
- `worldX` → js/debug/de_selection-vitals.js:52
- `worldY` → js/debug/de_selection-vitals.js:53
- `worst` → js/boot/bo_paster.js:194
- `worstCost` → js/boot/bo_paster.js:200
- `worstName` → js/boot/bo_paster.js:199
- `wrap` → js/core/ms-probe/ms_record.js:27
- `WRAP_MAX` → js/core/future-cache/fc_util.js:17
- `wrapAsync` → js/core/ms-probe/ms_record.js:31
- `write` → js/debug/measure/mx_pages.js:142
- `writeSource` → js/heat/maps/dynamic/ma_burn-map.js:47
- `x` → js/camera/ca_camera.js:40 · js/debug/work-wheel/ww_render.js:147 · js/input/debug/id_state.js:17 · js/input/maps/static/aims/am_state.js:28 · js/ui/maps/ma_panel-port.js:167
- `y` → js/camera/ca_camera.js:41 · js/debug/work-wheel/ww_render.js:148 · js/input/debug/id_state.js:18 · js/input/maps/static/aims/am_state.js:29 · js/ui/maps/ma_panel-port.js:168
- `ZOOM_FACTOR` → js/ui/ui_zoom-enhancer.js:10
- `ZOOM_MIN` → js/debug/selection-extras/se_metrics.js:6
- `ZOOM_STEP` → js/input/droplist/dl_core.js:4
- `ZOOM_UNITS_PER_SEC` → js/debug/selection-extras/se_metrics.js:12
- `ZoomEnhancer` → js/ui/ui_zoom-enhancer.js:13

## 3. Tree — files and what's in them


### js/boot/

**bo_paster.js**
- obj `Paster` :4
    - .`enqueue` :29
    - .`clear` :34
    - .`build` :40
    - .`arm` :62
    - .`step` :79
    - .`rush` :90
    - .`tick` :95
    - .`_next` :126
    - .`_birth` :130
    - .`_score` :154
    - .`_avgMs` :180
    - .`_resetSampler` :181
    - .`get total` :183
    - .`get live` :184
    - .`get pct` :185
    - .`get phase` :186
    - .`get modeName` :187
    - .`get frameMs` :188
    - .`get fps` :189
    - .`get nextName` :190
    - .`get lastName` :191
    - .`get lastCost` :192
    - .`get worst` :194
    - .`get worstName` :199
    - .`get worstCost` :200
    - .`get sumCost` :201
    - .`get doStep` :203
    - .`set doStep` :204
    - .`get doRush` :206
    - .`set doRush` :207
    - .`get doLedger` :209
    - .`set doLedger` :210
    - .`get doRepaste` :212
    - .`set doRepaste` :213
    - .`dump` :215

### js/buttons/

**bu_button-registry.js**
- const `LONG_PRESS_MS` :4
- obj `ButtonRegistry` :6
    - .`register` :10
    - .`healthy` :19
    - .`startHold` :25
    - .`endHold` :41
    - .`cancelHold` :56
    - .`dispatchHotkey` :63
    - .`get` :79
    - .`list` :80
    - .`isHeld` :81
    - .`allHeld` :82

### js/camera/

**ca_camera.js**
- obj `CameraModule` :6
    - .`init` :12
    - .`tick` :20
    - .`apply` :24
    - .`screenToWorld` :30
    - .`worldToScreen` :38
    - .`x` :40
    - .`y` :41
    - .`frameBodies` :45

### js/config/base/

**cf_config-audio.js**

**cf_config-game.js**

**cf_config-overlay.js**

**cf_config-physics.js**

**cf_config-render.js**

### js/config/

**cf_config-index.js**
- obj `SAFE_FALLBACK` :4
- fn `showConfigErrorToast` :37
- fn `getSafeProfile` :50
- obj `BASE` :68
- fn `loadBase` :71
- const `CONFIG` :89
- fn `applyConfigToCSS` :92
- method `setTimeout` :43
- method `setTimeout` :46

### js/core/

**co_anim-ops.js**
- const `_entries` :7
- const `_advances` :9
- const `_ticks` :10
- const `_lastN` :11
- const `_modeWas` :12
- const `_nominalWas` :13
- fn `_num` :15
- const `MODE_TICK` :18
- fn `_nominalHz` :21
- fn `_hzOf` :26
- fn `_mode` :28
- fn `_anchor` :33
- obj `AnimOps` :38
    - .`register` :41
    - .`setWarm` :66
    - .`unregister` :77
    - .`isDone` :125
    - .`index` :127
    - .`isWarm` :129
    - .`get census` :131
    - .`get entries` :152
    - .`get rows` :160
    - .`reset` :168

**co_atlas-ledger.js**
- const `_r` :11
- fn `_ceilingMB` :18
- obj `AtlasLedger` :20
    - .`declare` :25
    - .`release` :32
    - .`clear` :34
    - .`get totalBytes` :36
    - .`get totalMB` :42
    - .`get ceilingMB` :44
    - .`get load` :48
    - .`get census` :54
    - .`get debugInfo` :60

**co_color-palette.js**
- obj `ColorPalette` :4
    - .`getPalette` :57
    - .`hslToHex` :61
    - .`getPaletteHex` :73
    - .`generateRandom` :78
    - .`h` :83
    - .`listPalettes` :91
    - .`setCurrent` :95

**co_config.js**
- obj `config` :3
    - .`get COLLISION_R` :19
    - .`get LOOSE_HIT_R` :20
- obj `burntConfig` :40

**co_cycle-meter.js**
- obj `CycleMeter` :5
    - .`frame` :20
    - .`paint` :39

**co_dormancy.js**
- const `PARTS` :10
- const `_seenKeys` :12
- obj `_asm` :13
- const `Dormancy` :22

**co_event-schedule.js**
- const `_nextId` :5
- obj `EventSchedule` :7
    - .`schedule` :14
    - .`due` :27
    - .`firing` :35
    - .`fire` :41
    - .`invalidate` :47
    - .`forBody` :53
    - .`clear` :59
    - .`get size` :61
    - .`describe` :63
    - .`report` :74

**co_future-cache.js**
- const `PARTS` :12
- const `_seen` :14
- obj `_asm` :23
- const `FutureCache` :25

**co_gate.js**
- const `_gates` :4
- obj `Gate` :6
    - .`declare` :8
    - .`clear` :17
    - .`clearAll` :18
    - .`pass` :20
    - .`list` :30
    - .`get stats` :36

**co_governor.js**

**co_math.js**
- const `PI2` :3
- const `rnd` :4
- fn `rndR` :5
- fn `clamp` :6
- fn `lerp` :7
- const `hypot` :8
- fn `makeRockShape` :10
- fn `convexHull` :19
- fn `getPlanetRadius` :44

**co_mem-probe.js**
- const `SECTIONS` :18
- obj `CONFIDENCE` :20
- fn `_graphicsBytes` :33
- const `_static` :41
- const `_sources` :42
- obj `ITEM_BYTES` :52
- fn `estimate` :65
- fn `_vaultBytes` :76
- fn `_heapBytes` :102
- const `_last` :107
- const `_at` :108
- const `_costMs` :109
- const `_samples` :110
- obj `MemProbe` :112
    - .`get enabled` :119
    - .`get intervalMs` :125
    - .`declare` :134
    - .`source` :145
    - .`release` :151
    - .`clear` :153
    - .`get last` :213
    - .`get sections` :214
    - .`get totalMB` :215
    - .`fitsBeat` :222
    - .`get debugInfo` :230

**co_ms-probe.js**
- const `PARTS` :10
- const `_seen` :15
- obj `_asm` :16
- const `MsProbe` :25

**co_post-buffer.js**
- obj `KIND` :20
- const `_KINDS` :21
- const `_EMA` :23
- const `_SEED_MS` :24
- const `_reg` :26
- fn `_on` :29
- fn `_padMs` :30
- fn `_adaptOn` :31
- fn `_window` :32
- fn `_maxDefers` :33
- fn `_budgetMs` :40
- obj `PostBuffer` :45
    - .`declare` :60
    - .`forget` :84
    - .`clear` :85
    - .`isReady` :100
    - .`get pending` :101
    - .`get registrants` :102
    - .`spend` :184
    - .`_adapt` :201
    - .`get starved` :218
    - .`get lateRate` :225
    - .`report` :237
    - .`get debugInfo` :261
- fn `_rectMeets` :287
- fn `_now` :295

**co_prefs-store.js**
- const `KEY` :7
- const `KEY_TMP` :8
- const `SAVE_MS` :9
- const `PANEL_FIELDS` :11
- fn `_rangeMap` :18
- fn `_canSet` :37
- fn `_isWritableOverride` :46
- obj `PrefsStore` :50
    - .`collect` :55
    - .`_integrityOk` :92
    - .`apply` :100
    - .`_fixViewCoords` :140
    - .`save` :157
    - .`load` :169
    - .`export` :191
    - .`import` :201
    - .`clear` :210
    - .`knobs` :214
    - .`clearKnobs` :225
    - .`_toast` :244
    - .`resetToBase` :272
    - .`init` :280

**co_quality-ladder.js**
- const `REJECT` :4
- const `TWEEN` :5
- const `ARCADE` :6
- const `SIMULATION` :7
- const `COMMIT` :10
- obj `QualityLadder` :12
    - .`tier` :16
    - .`accept` :24
    - .`committable` :30
    - .`tweenable` :32
    - .`match` :34

**co_que-ops.js**
- obj `QueOps` :15
    - .`tickPost` :16
    - .`get laneInfo` :17
    - .`beginFrame` :21
    - .`setFrameCeiling` :22
    - .`get costTable` :26
    - .`resetLedger` :35
    - .`get fitInfo` :36
    - .`remaining` :50
    - .`get frameBudget` :51
    - .`get frameElapsed` :52
    - .`updateConfig` :53
    - .`getDebugInfo` :57
    - .`flush` :61
    - .`clearSubject` :62
    - .`removeById` :63
    - .`registerSubject` :64
    - .`get queueSize` :65
    - .`get fps` :66
    - .`get coolingState` :67
    - .`get budget` :68
    - .`get opsProcessed` :69
    - .`get opsDeferred` :70
    - .`get opsSkipped` :71
    - .`get opsStaggered` :72
    - .`invalidate` :73
    - .`setOrderPolicy` :80
    - .`get orderPolicy` :81
    - .`get orderPolicies` :82
    - .`get totalCoalesced` :83
    - .`get totalExpired` :84
    - .`get totalStale` :85
    - .`get totalEnqueued` :86
    - .`get totalCompleted` :87
    - .`get totalTossed` :88
    - .`get totalFailed` :89
    - .`get budgetUsed` :90
    - .`get stats` :91
    - .`get config` :92
    - .`get label` :93
    - .`get pressure` :94

**co_render-pulse.js**
- const `HZ_MULTIPLIERS` :7
- obj `RenderPulse` :9
    - .`get baseHz` :20
    - .`get ladder` :25
    - .`get isAuto` :30
    - .`get ladderHz` :36
    - .`get presentHz` :46
    - .`get hz` :50
    - .`get interval` :51
    - .`get isEvenRate` :56
    - .`get presentDivisors` :57
    - .`get slots` :68
    - .`get maskRev` :73
    - .`get beatsMissed` :82
    - .`get beatIndex` :83
    - .`get lastPaintedBeat` :84
    - .`starvedAge` :86
    - .`paintedAge` :87
    - .`slotOf` :89
    - .`_beatAt` :97
    - .`setSlots` :105
    - .`toggleKey` :135
    - .`setKey` :141
    - .`isKeyOn` :145
    - .`allKeysOn` :146
    - .`everyNth` :148
    - .`get keysOn` :154
    - .`get currentKey` :155
    - .`get pianoLabel` :156
    - .`get mask` :157
    - .`shouldDraw` :159
    - .`beginFrame` :161
    - .`markRendered` :188
    - .`renderReserve` :211
    - .`queOpsCeiling` :215
    - .`spareMs` :223
    - .`get spareAvg` :230
    - .`get headroomPct` :232
    - .`budgetLeft` :236
    - .`mark` :242
    - .`get phaseAvg` :250
    - .`endFrame` :256
    - .`resetLedger` :302
    - .`get debugInfo` :306
    - .`hzMode` :313

**co_scale.js**
- obj `REAL` :8
- const `CLASSES` :18
- obj `SOURCE_STAMP` :29
- obj `Scale` :35
    - .`sources` :38
    - .`constants` :47
    - .`metres` :55
    - .`km` :56
    - .`pixels` :57
    - .`au` :58
    - .`pxPerAu` :59
    - .`kg` :60
    - .`seconds` :61
    - .`days` :62
    - .`subPixelMetres` :64
    - .`gravityAt` :66
    - .`orbitalSpeedAt` :73
    - .`orbitalPeriodAt` :80
    - .`star` :85
    - .`className` :98
    - .`representable` :103
    - .`geometryWarnings` :127
    - .`report` :141

**co_state-cache.js**
- obj `StateCache` :6
    - .`get maxSize` :11
    - .`_f` :15
    - .`_idOf` :21
    - .`captureSnapshot` :28
    - .`push` :76
    - .`getInterpolationData` :84
    - .`getRecentBodies` :96
    - .`clear` :107
    - .`get debugInfo` :112

**co_state.js**
- obj `state` :4
- obj `SUN` :19
- const `solarTentacles` :20
- const `PALS` :22
- const `PAL_NAMES` :32
- const `AST_PALETTE` :34
- const `SPEED_MAX` :41
- const `RING_MIN_RADIUS` :42
- const `RING_PARTICLES` :43
- const `AST_SPAWN_INTERVAL` :44
- const `AST_MAX` :45
- fn `setSunGravMult` :47
- fn `setPhysSpeed` :49
- fn `togglePause` :55
- fn `triggerShake` :60
- const `physSpeed` :65
- const `paused` :66
- const `sunGravMult` :67

**co_version.js**
- const `VERSION_NAME` :4
- const `VERSION_TITLE` :11
- const `VERSION_MOTTO` :12
- const `VERSION_STAGE` :19
- const `VERSION_PUBLIC` :20
- const `VERSION_ERA` :21
- const `VERSION_MAJOR` :22
- const `VERSION_SERIAL` :23
- const `VERSION_PAD` :24
- const `VERSION_LINEAGE` :27
- const `VERSION` :35
- const `VERSION_FULL` :40
- const `VERSION_ORDINAL` :43
- fn `normalizeOrdinal` :47
- const `VERSION_DATE` :54
- obj `VersionInfo` :56
    - .`toString` :71

### js/core/dormancy/

**dm_classify.js**
- obj `CLASSIFY` :9
    - .`classify` :10
    - .`_reset` :148

**dm_coast.js**
- obj `COAST` :6
    - .`get stage2Enabled` :8
    - .`get coastK` :9
    - .`coastMultiplier` :11
    - .`resetCoastPhase` :28

**dm_geom.js**
- const `SCAN_INTERVAL_MS` :3
- const `MAX_SAMPLES` :4
- const `MIN_HORIZON` :5
- const `DEF_MARGIN` :6
- const `DEF_SUN_PAD` :7
- const `DEF_HORIZON` :8
- fn `centroid` :10
- fn `declaredRadius` :23

**dm_state.js**
- obj `STATE` :3
    - .`isCold` :14
    - .`wakeTick` :15

**dm_tick.js**
- obj `TICK` :7
    - .`tick` :8
    - .`wake` :21

**dm_witness.js**
- obj `WITNESS` :9
    - .`drawWitness` :11
    - .`get debugInfo` :53

### js/core/future-cache/

**fc_pack.js**
- obj `pack` :6
    - .`_packEntry` :7
    - .`_materialize` :48
    - .`peekAt` :84

**fc_play.js**
- obj `play` :7
    - .`playNext` :8
    - .`recordLiveTick` :53
    - .`_wrapGuard` :63
    - .`invalidate` :74
    - .`reset` :81

**fc_query.js**
- obj `query` :5
    - .`get bufferedAhead` :6
    - .`get playheadTick` :12
    - .`get frontierTick` :14
    - .`get bufferedRange` :16
    - .`get active` :20
    - .`get hasNext` :24
    - .`get hitRateLabel` :28
    - .`get phantomLabel` :34
    - .`get hitsMissesLabel` :40
    - .`get debugInfo` :44

**fc_shadow.js**
- obj `shadow` :14
    - .`_shadowTick` :15
    - .`_timedShadowTick` :140
    - .`pump` :146

**fc_splice.js**
- obj `splice` :4
    - .`spliceBodyIntoFuture` :5
    - .`unspliceBody` :31

**fc_state.js**
- obj `state` :5
    - .`get packed` :30
    - .`_sig` :32
    - .`_sigMatches` :41
    - .`_entryBytes` :51
    - .`_store` :62

**fc_util.js**
- const `HARD_CAP` :14
- const `WRAP_MAX` :17
- fn `cloneBodies` :19
- fn `cloneLoose` :31
- fn `cloneAsteroids` :34
- const `PSTRIDE` :39

### js/core/governor/

**gv_cache.js**
- obj `CacheGov` :6
    - .`get enabled` :7
    - .`reportFill` :15
    - .`get targetAhead` :25
    - .`get msBudget` :32
    - .`get label` :36

**gv_class.js**
- class `Governor` :6
    - .`constructor` :15
    - .`get max` :54
    - .`set max` :61
    - .`multiply` :65
    - .`divide` :72
    - .`add` :77
    - .`subtract` :81
    - .`idle` :85
    - .`resetToZero` :94
    - .`_clampToRange` :100
    - .`_step` :107
    - .`get value` :178
    - .`get label` :182
    - .`get pressure` :191

**gv_defaults.js**
- const `OVERRIDE_DEFAULTS` :6

**gv_dynamic-max.js**
- fn `_govBase` :8
- fn `resolveDynamicMax` :14

**gv_gain.js**
- const `NEUTRAL` :43
- const `_groups` :52
- const `_gain` :53
- const `_factor` :54
- const `_active` :55
- const `MASTER` :59
- fn `SYNTHETIC` :90
- fn `refold` :91
- obj `Gain` :112
    - .`get active` :113
    - .`get MASTER` :114
    - .`define` :121
    - .`groups` :126
    - .`members` :127
    - .`gain` :129
    - .`set` :135
    - .`reset` :143
    - .`resetAll` :144
    - .`factor` :146
    - .`apply` :162
    - .`report` :169

**gv_input.js**
- obj `InputGov` :6
    - .`get BASE` :10
    - .`get frameSkip` :14
    - .`shouldProcess` :18
    - .`get fractionLabel` :30
    - .`get processedLabel` :35
    - .`get label` :40

**gv_knobs.js**
- obj `KNOBS` :3

**gv_overrides.js**
- obj `ManualOverrides` :8
    - .`_recordUndo` :15
    - .`undo` :30
    - .`clearUndo` :37
    - .`residue` :39
    - .`purgeResidue` :56
    - .`set` :66
    - .`manIsOpen` :84
    - .`manSet` :86
    - .`manReport` :100
    - .`setMachine` :104
    - .`promoteMachine` :119
    - .`reset` :129
    - .`resetAllVariables` :141
    - .`get` :154
    - .`base` :173
    - .`isManual` :177
    - .`_proxy` :181
    - .`get value` :184
    - .`set value` :185
    - .`get isManual` :186
    - .`get renderFrameSkipProxy` :190
    - .`get renderPathName` :192

**gv_physics.js**
- obj `PhysicsGov` :6
    - .`feedChaos` :15
    - .`get step` :19
    - .`get substeps` :23
    - .`get timeScale` :30
    - .`get BASE` :34
    - .`get frameSkip` :38
    - .`shouldTick` :42
    - .`get fractionLabel` :54
    - .`get tickedLabel` :59
    - .`get substepLabel` :64
    - .`get label` :68
    - .`update` :75

**gv_promote.js**
- const `_origin` :22
- fn `promote` :24
- fn `promoted` :77
- method `get` :60
- method `set` :64

**gv_registry.js**
- const `_registry` :3
- const `_scope` :26
- fn `openReadScope` :28
- fn `closeReadScope` :29
- fn `readScopeStats` :30
- obj `GovernorRegistry` :32
    - .`register` :33
    - .`get` :37
    - .`has` :40
    - .`clear` :43
- fn `resolveVariable` :48
- method `get` :73
- method `set` :74
- method `reset` :75
- method `get` :81
- method `set` :103

**gv_render-path.js**
- const `RENDER_PATHS` :6
- fn `renderPath` :16

**gv_render.js**
- obj `RenderGov` :6
    - .`get BASE` :12
    - .`feedChaos` :16
    - .`tick` :25
    - .`get frameSkip` :29
    - .`shouldRender` :33
    - .`get fractionLabel` :45
    - .`get renderedLabel` :50
    - .`get label` :55

**gv_screen.js**
- obj `ScreenGov` :6
    - .`tick` :38
    - .`_eval` :75
    - .`freeze` :128
    - .`thaw` :129
    - .`get hz` :131
    - .`get targetFps` :133
    - .`get effectiveHz` :138
    - .`get bakeFrames` :146
    - .`get label` :151
    - .`get debugInfo` :156

**gv_trail.js**
- obj `TrailGov` :6
    - .`get enabled` :7
    - .`get glowDepth` :8
    - .`get glowFade` :9
    - .`get accumFeedback` :10
    - .`get label` :14
    - .`get debugInfo` :16

### js/core/governors/

**go_governor-profiles.js**
- obj `PROFILES` :5
- obj `GovernorProfiles` :41
    - .`applyProfile` :44
    - .`resetAll` :60
    - .`get isDirty` :68
    - .`get activeProfile` :77
    - .`get label` :81
    - .`get keys` :91
    - .`get profiles` :95
    - .`setBase` :99

**go_gui-governor.js**
- const `CANVAS_EVERY_HALT` :5
- obj `GuiGovernor` :7
    - .`get mode` :11
    - .`get slowFactor` :12
    - .`get simRate` :15
    - .`get paused` :16
    - .`shouldRenderCanvas` :18
    - .`get label` :24
    - .`get debugInfo` :26

**go_master-governor.js**
- obj `MasterGovernor` :4
    - .`unregister` :15
    - .`lockRatios` :20
    - .`setValue` :27
    - .`reset` :36
    - .`get value` :41
    - .`get label` :45
    - .`get pressure` :49
    - .`get debugInfo` :53
    - .`scaled` :60
    - .`clear` :69

**go_resolution-governor.js**
- const `LADDER` :7
- const `OVER_K` :9
- const `UNDER_K` :10
- const `DOWN_MS` :11
- const `UP_MS` :12
- const `HOLD_MS` :13
- const `EMA_A` :14
- const `SPIKE_MS` :15
- fn `_rungIndex` :17
- obj `ResolutionGov` :26
    - .`get enabled` :38
    - .`get floor` :39
    - .`get budgetMs` :46
    - .`tick` :51
    - .`_step` :83
    - .`get debugInfo` :101

**go_tween-governor.js**
- obj `TweenGovernor` :4
    - .`registerTween` :7
    - .`shouldPause` :25
    - .`getPausedBodies` :37
    - .`clearAll` :51
    - .`get pausedCount` :56
    - .`get paused` :59

### js/core/maps/

**ma_field-grid.js**
- class `FieldGrid` :4
    - .`constructor` :6
    - .`resize` :18
    - .`setBounds` :27
    - .`_applyCellSize` :34
    - .`clear` :41
    - .`index` :43
    - .`colOf` :45
    - .`rowOf` :50
    - .`contains` :55
    - .`cellCenter` :59
    - .`splat` :65
    - .`sample2` :69

**ma_map-rule.js**

### js/core/maps/map-rule/

**mr_body-fields.js**
- const `_vals` :10
- obj `BodyFields` :12
    - .`_ensure` :17
    - .`get enabled` :30
    - .`tick` :32
- const `_seen` :69

**mr_collision-fields.js**
- obj `CollisionFields` :7
    - .`get renter` :8
    - .`mark` :14

**mr_force-field.js**
- obj `_ffScr` :7
- obj `ForceField` :8
    - .`get renter` :10
    - .`get hot` :16
    - .`coolOne` :17
    - .`implant` :19
    - .`absorbInto` :26
    - .`ghostScale` :30

**mr_impact-field.js**
- obj `ImpactField` :7
    - .`get renter` :8
    - .`pulse` :14

**mr_loose-fields.js**
- obj `LooseFields` :7
    - .`get renter` :8
    - .`get enabled` :13
    - .`clear` :15
    - .`mark` :22

**mr_maprule.js**
- obj `MapRule` :8
    - .`get anchorSpan` :13
    - .`get latticeN` :15
    - .`anchorWatch` :21
    - .`ledger` :33
    - .`ledgerText` :66
    - .`refreshAll` :75
    - .`declare` :108
    - .`get` :115
    - .`get names` :117
    - .`list` :119
    - .`setResolution` :128
    - .`scene` :130
    - .`watchScene` :132

**mr_nova-fields.js**
- obj `NovaFields` :9
    - .`get renter` :10
    - .`explode` :16

**mr_plane-fields.js**
- obj `PlaneFields` :6
    - .`get renter` :7
    - .`clear` :13
    - .`mark` :19
    - .`maskAt` :31
    - .`hasPlane` :37
    - .`otherPlanesAt` :41

**mr_renter.js**
- class `Renter` :8
    - .`constructor` :9
    - .`_applyResolution` :35
    - .`_bbEmpty` :55
    - .`_bbReset` :57
    - .`_bbTouch` :59
    - .`_bbRect` :67
    - .`chIndex` :77
    - .`deposit` :79
    - .`pulse` :113
    - .`retire` :134
    - .`refresh` :143
    - .`notePaint` :192
    - .`_anyNonZero` :194
    - .`wipe` :200
    - .`_smooth` :207
    - .`absorb` :241
    - .`absorb2` :249
- obj `_abs2` :255

### js/core/ms-probe/

**ms_anchor.js**
- obj `ANCHORING` :5
    - .`anchor` :7
    - .`unanchoredCount` :19
    - .`exportAnchored` :25

**ms_coverage.js**
- obj `COVERAGE` :5
    - .`coverage` :7

**ms_entry.js**
- const `WINDOW` :3
- const `PACK` :4
- fn `_makeEntry` :6
- fn `_record` :17
- fn `_calc` :23
- fn `_commit` :42
- const `_probes` :49
- fn `_get` :51

**ms_maps.js**
- obj `MAPS` :3

**ms_read.js**
- obj `READ` :5
    - .`get _probes` :7
    - .`all` :9
    - .`reset` :16
    - .`resetAll` :20
    - .`allAsMap` :24
    - .`get topAvg` :33
    - .`get topLabel` :42
    - .`dotAtlasMetrics` :51
    - .`log` :68

**ms_record.js**
- obj `RECORD` :5
    - .`call` :9
    - .`callAsync` :18
    - .`wrap` :27
    - .`wrapAsync` :31
    - .`record` :35
    - .`stats` :40

### js/core/que-ops/

**qo_config.js**
- const `COOLING_STATES` :4
- obj `DEFAULT_CONFIG` :5
- obj `ORDER_POLICIES` :16
    - .`priority` :17
    - .`fifo` :18
    - .`lifo` :19
    - .`deadline` :20
- obj `SUBJECTS` :23
- obj `_state` :40

**qo_cost.js**
- const `_ledger` :6
- const `_EMA` :7
- const `_SEED_MS` :8
- const `_RANDOM_ID` :9
- fn `_costKey` :12
- fn `_predictMs` :20
- fn `_recordMs` :26
- fn `_fitBudgetMs` :37
- fn `_fitOn` :42
- fn `_msOnly` :45
- fn `_queueCap` :48
- fn `_ageBoost` :51
- fn `_maxDefers` :52

**qo_lane.js**
- fn `_postLaneOn` :7
- fn `_postPad` :10
- fn `_postBudgetMs` :15
- fn `_laneAdmits` :26
- obj `_lane` :32
- fn `_laneInfo` :37
- fn `_laneReset` :50

**qo_life.js**
- fn `_resetStats` :8
- fn `_updateFPS` :25
- fn `_adaptCoolingState` :35
- fn `_maintainQueueSize` :50
- fn `_init` :65

**qo_queue.js**
- const `_ghostCapture` :6
- obj `_frame` :9
- const `_keyMap` :12
- fn `_settle` :14
- fn `_discard` :20
- fn `_add` :25
- fn `_beginGhostCapture` :60
- fn `_endGhostCapture` :61

**qo_tick.js**
- const `_overflowWarned` :10
- fn `_tick` :13

### js/core/render-pulse/

**rp_adapt.js**
- const `WINDOWS` :5
- const `RESAMPLE_MS` :6
- const `MAX_STRIDE` :7
- const `_enabled` :9
- const `_phaseAt` :10
- const `_window` :11
- const `_samples` :12
- const `_beats` :13
- const `_lastPaint` :14
- const `_stride` :15
- const `_seq` :16
- const `_last` :17
- fn `_pickWindow` :19
- fn `_applyStride` :22
- obj `PulseAdapt` :30
    - .`get isOn` :32
    - .`get stride` :33
    - .`get window` :34
    - .`get lastSample` :36
    - .`enable` :38
    - .`disable` :48
    - .`toggle` :54
    - .`get label` :98
    - .`get debugInfo` :100

**rp_auto-m1.js**
- const `WINDOWS` :6
- const `RESAMPLE_MS` :7
- const `CLEAN_RUN` :8
- const `MIN_KEYS` :9
- const `MIN_PAINTS` :12
- const `_enabled` :14
- const `_phaseAt` :15
- const `_window` :16
- const `_paints` :17
- const `_starved` :18
- const `_seen` :19
- const `_skip` :20
- const `_lastPaint` :23
- const `_clean` :24
- const `_seq` :25
- const `_last` :26
- fn `_pickWindow` :28
- fn `_ceiling` :31
- fn `_slots` :39
- fn `_stepDown` :45
- fn `_stepUp` :53
- obj `AutoM1` :62
    - .`get isOn` :64
    - .`get keysOn` :65
    - .`get ceiling` :66
    - .`get lastSample` :68
    - .`enable` :70
    - .`disable` :81
    - .`toggle` :87
    - .`get label` :157
    - .`get debugInfo` :159

**rp_checkup.js**
- const `_hz` :4
- const `_last` :5
- fn `_clampHz` :7
- obj `PulseCheckup` :11
    - .`get hz` :12
    - .`setHz` :13
    - .`get intervalMs` :14
    - .`debugInfo` :22

**rp_red.js**
- const `MIN_KEYS` :5
- const `CHURN_EMA` :6
- const `MAX_SPACE` :7
- const `_enabled` :11
- const `_lastPaint` :12
- const `_owned` :13
- const `_offAt` :14
- const `_spacing` :16
- const `_even` :17
- const `_cleanRun` :18
- const `_rev` :19
- const `_released` :20
- const `_cut` :21
- const `_churn` :22
- const `_lastMove` :23
- fn `_restoreAll` :26
- fn `_syncBase` :36
- fn `_oldestOwned` :45
- obj `Red` :53
    - .`get isOn` :55
    - .`get spacing` :57
    - .`get even` :58
    - .`get keysOn` :59
    - .`get held` :60
    - .`get churn` :61
    - .`enable` :63
    - .`setEven` :74
    - .`toggleEven` :80
    - .`disable` :84
    - .`toggle` :93
    - .`tick` :99
    - .`get label` :166
    - .`get debugInfo` :168

### js/debug/ai/

**ai_bytes.js**
- const `LS_BASE` :10
- const `LS_LEDGER` :11
- const `OPS` :34
- fn `tracked` :40
- obj `bytes` :46
    - .`_bytesLedger` :50
    - .`_bytesMark` :56
    - .`cmd_bytes` :66
    - .`_bytesRead` :129

**ai_carry.js**
- fn `carryShellIsTrapped` :9
- obj `carry` :16
    - .`cmd_carry` :17

**ai_clip.js**
- const `_pending` :22
- obj `clip` :24
    - .`cmd_clip` :26
    - .`_clipCaps` :35
    - .`_clipAuto` :51
    - .`_clipAssist` :74
    - .`_clipApply` :97
    - .`_clipSet` :130
    - .`_clipReport` :141

**ai_curve.js**
- const `PARTS` :10
- const `_seenKeys` :12
- obj `_asm` :13
- const `curve` :22

**ai_fidelity.js**
- const `EXPECT_KEYS` :11
- const `GONE_KEYS` :23
- fn `_pct` :25
- fn `_pc` :26
- obj `fidelity` :28
    - .`cmd_fidelity` :33
    - .`_fidRegister` :41
    - .`_fidRow` :114
    - .`_fidRaw` :119
    - .`_fidTest` :128

**ai_flow.js**
- obj `flow` :20
    - .`cmd_flow` :22
    - .`_flowRoute` :33
    - .`_flowWhy` :70
    - .`_flowAsk` :147

**ai_frame.js**
- const `LS_FRAME` :4
- const `MIN_W` :6
- fn `_vw` :8
- fn `_vh` :9
- obj `frame` :11
    - .`_frameLoad` :15
    - .`_frameSave` :23
    - .`_frameApply` :28
    - .`_frameInit` :49
    - .`cmd_frame` :109

**ai_grow.js**
- obj `grow` :11
    - .`_growTick` :21
    - .`_growWipe` :39
    - .`cmd_grow` :45
    - .`_growIdleEnter` :124
    - .`_growIdleExit` :130
    - .`_growReport` :139

**ai_gui.js**
- obj `gui` :11
    - .`cmd_layout` :12
    - .`cmd_knobs` :33
    - .`cmd_knob` :55
    - .`cmd_buttons` :72
    - .`cmd_panels` :82
    - .`_gridOk` :133
    - .`_autoBox` :138
    - .`_gridState` :143
    - .`_atlasState` :162

**ai_hello.js**
- const `PREFS_KEY` :13
- const `ARCHIVE` :14
- obj `hello` :16
    - .`_helloManualNow` :24
    - .`_helloArchive` :38
    - .`_helloReset` :57
    - .`_helloVerifyClean` :65
    - .`cmd_hello_restore` :73
    - .`cmd_hello` :91
    - .`_helloKnobsOnly` :190

**ai_help.js**
- obj `help` :6
    - .`cmd_legend` :13
    - .`cmd_help` :18

**ai_history.js**
- fn `_f` :13
- obj `history` :15
    - .`cmd_history` :20
    - .`_hiMetrics` :32
    - .`_hiRecord` :44
    - .`world` :50
    - .`_hiRow` :91
    - .`_hiList` :103
    - .`_hiTemplate` :125
    - .`_hiStats` :154
    - .`_hiExport` :197
    - .`_hiClear` :240
    - .`cmd_version` :250
    - .`_hiTodo` :265
    - .`_shellName` :314
    - .`_hiPanel` :322
    - .`_paintHistory` :324

**ai_ink.js**
- obj `SWATCH` :20
- obj `ink` :31
    - .`cmd_ink` :32

**ai_learn.js**
- const `LS_VOICE` :9
- obj `learn` :11
    - .`_learnVoice` :16
    - .`_learnSetVoice` :21
    - .`cmd_learn` :31
    - .`_learnIndex` :59
    - .`_learnVerb` :77
    - .`_learnAll` :100

**ai_man.js**
- obj `man` :5
    - .`cmd_man` :6

**ai_mask.js**
- fn `_method` :10
- obj `mask` :16
    - .`cmd_mask` :17
    - .`_maskRead` :61

**ai_measure.js**
- fn `_kv` :9
- obj `measure` :14
    - .`cmd_hour` :17
    - .`cmd_hour_stop` :48
    - .`cmd_mx` :69
    - .`cmd_page` :107

**ai_ops.js**
- obj `ops` :11
    - .`cmd_stop` :12
    - .`cmd_gap` :18
    - .`cmd_recipes` :27
    - .`cmd_run` :37
    - .`cmd_sweep` :48
    - .`_runList` :106
    - .`_iterate` :118
    - .`bodies` :124
    - .`grid` :125
    - .`floor` :126
    - .`aborted` :132
    - .`cmd_warm` :168
    - .`_warmAtlas` :207
    - .`_stabilize` :227
    - .`_regrid` :239
    - .`cmd_rest` :252

**ai_pianos.js**
- obj `pianos` :41
    - .`cmd_pianos` :42

**ai_power.js**
- const `_anchor` :9
- obj `power` :11
    - .`cmd_power` :12

**ai_prime.js**
- const `LS_PRIME` :9
- const `SETTLE_FRAMES` :14
- const `SAMPLE_FRAMES` :15
- const `SAMPLE_MAX_MS` :16
- const `SETTLE_MAX_MS` :17
- const `JITTER_GRACE` :25
- const `LATE_TOLERANCE` :29
- const `JUDDER_EPS` :35
- const `ANCHOR_EVERY` :41
- const `ANCHOR_BODIES` :42
- const `THROTTLE_WARN` :43
- const `THROTTLE_VOID` :44
- const `LADDER` :49
- obj `prime` :51
    - .`_primeCount` :57
    - .`_primeDoor` :65
    - .`_primeTrial` :75
    - .`_primeNeed` :93
    - .`_primeBeats` :99
    - .`_primePanel` :115
    - .`_primeTarget` :119
    - .`_primeCeiling` :129
    - .`_primeTargetNote` :138
    - .`_primeRow` :146
    - .`cmd_prime` :153
    - .`_primeDetectorNote` :303
    - .`_primeReport` :322
    - .`_primeLast` :372

**ai_profile.js**
- const `KINDS` :10
- obj `profile` :12
    - .`cmd_profile` :14
    - .`_prName` :25
    - .`_prPage` :31
    - .`_prPrefs` :62
    - .`_prExport` :94
    - .`_prImport` :122
    - .`_profileTap` :159

**ai_say.js**
- obj `say` :8
    - .`_say` :9
    - .`_report` :25
    - .`_recall` :30
    - .`_transcript` :36
    - .`_headerNow` :40
    - .`cmd_export` :61
    - .`cmd_cls` :80
    - .`cmd_copy` :82
    - .`_copy` :84

**ai_share.js**
- const `LS_PICKER` :10
- fn `_pickerDead` :11
- fn `_okPlan` :17
- fn `_kb` :29
- fn `_shareBlocker` :32
- obj `share` :47
    - .`cmd_share` :57
    - .`_armAfterPlan` :71
    - .`_sharePayload` :81
    - .`_shareBrief` :105
    - .`_shareFire` :126
    - .`_paintShare` :202

**ai_shell.js**
- obj `shell` :10
    - .`toggle` :26
    - .`open` :28
    - .`close` :36
    - .`_build` :42
    - .`_submit` :322
    - .`run` :344

**ai_split.js**
- obj `split` :14
    - .`cmd_split` :15
    - .`_splitFeed` :30
    - .`_splitPaint` :36

**ai_stamp.js**
- obj `stamp` :9
    - .`cmd_stamp` :10
    - .`cmd_bench` :94
    - .`cmd_intent` :137

**ai_stats.js**
- obj `stats` :10
    - .`_sample` :11
    - .`_measure` :49
    - .`_sampleNote` :59
    - .`_stats` :67
    - .`cmd_probe` :79
    - .`cmd_ab` :120

**ai_templates.js**
- const `REST_AFTER_MIN` :7
- const `REST_SEC` :8
- fn `_uniq` :10
- obj `templates` :12
    - .`cmd_template` :16
    - .`_tplList` :29
    - .`_tplShow` :45
    - .`_tplAdd` :60
    - .`_tplQueue` :69
    - .`_tplRun` :84
    - .`_moreSheet` :128
    - .`_moreTap` :213
    - .`_paintMore` :215

**ai_todo.js**
- const `PROBE_BREAK_ORD` :13
- fn `_age` :15
- obj `todo` :21
    - .`_todoTap` :30
    - .`cmd_todo` :33
    - .`_tdHelp` :48
    - .`_tdList` :76
    - .`_tdByCategory` :123
    - .`_tdBySettle` :139
    - .`_tdMine` :157
    - .`_tdSetSettle` :169
    - .`_tdCheck` :180
    - .`_tdAdd` :191
    - .`_tdDone` :207
    - .`_tdInstructions` :221
    - .`_paintTodo` :248

**ai_touch.js**
- const `_lastRun` :23
- obj `VERDICT_MARK` :25
- obj `touch` :27
    - .`cmd_touch` :39
    - .`_touchCapture` :52
    - .`_touchProbe` :70
    - .`_touchReport` :96

**ai_tree.js**
- obj `tree` :7
    - .`cmd_tree` :8
    - .`cmd_coverage` :21
    - .`cmd_ledger` :53

**ai_util.js**
- const `LS_HIST` :19
- const `LS_GAP` :20
- const `MAX_HIST` :21
- const `MAX_LINES` :22
- const `DEFAULT_MAX_MS` :25
- const `MIN_HONEST_FRAMES` :26
- const `MIN_HONEST_MS` :27
- const `_bestNoise` :29
- const `VERBS` :32
- const `VERB` :105
- fn `_n` :107
- fn `_pad` :108
- fn `_f` :109
- fn `originOf` :112

**ai_world.js**
- obj `world` :23
    - .`cmd_sim` :24
    - .`cmd_spawn` :32
    - .`cmd_reset` :49
    - .`cmd_scale` :54
    - .`cmd_stars` :68
    - .`cmd_rates` :107
    - .`draws` :149
    - .`cmd_bands` :251
    - .`_bandsRaw` :302
    - .`cmd_predict` :408
    - .`cmd_residue` :415
    - .`cmd_pixels` :433
    - .`cmd_js` :532

### js/debug/ai/bytes/

**by_codec.js**
- const `RDX` :18
- fn `b36` :19
- fn `p36` :20
- fn `knobFingerprint` :35
- fn `encodeKnobs` :59
- fn `decodeKnobs` :84
- fn `encodeTests` :125
- fn `decodeTests` :137
- fn `encodeDelta` :158
- fn `checksum` :187
- method `tests` :143

**by_map.js**
- const `HEAD` :40
- fn `_spec` :42
- const `TAB` :56
- obj `byteMap` :58
    - .`_mapBuild` :61
    - .`_mapCmd` :106

### js/debug/ai/carry/

**cy_chunk.js**
- fn `ggHash` :4
- fn `carryId` :14
- fn `HEAD` :16
- fn `FOOT` :17
- fn `carryChunks` :21
- fn `carryJoin` :58

**cy_class.js**
- const `RULES` :4
- fn `classifyKey` :26
- const `DEVICE_KNOBS` :35
- fn `splitPrefs` :40
- fn `classifyStore` :55

**cy_import.js**
- obj `CARRY_IMPORT` :6
    - .`_carryLanding` :8

**cy_panel.js**
- obj `CARRY_PANEL` :5
    - .`_carryPanel` :7

**cy_post.js**
- obj `POST_HOSTS` :7
- fn `b64` :26
- fn `ggZip` :35
- fn `ggSeal` :46
- obj `CARRY_POST` :57
    - .`_carryPost` :59

### js/debug/ai/curve/

**cv_avg.js**
- obj `AVG` :6
    - .`cmd_avg` :9

**cv_curve.js**
- obj `CURVE` :9
    - .`cmd_curve` :11

**cv_floor.js**
- obj `FLOOR` :6
    - .`cmd_floor` :9
    - .`_floorCheck` :31

**cv_report.js**
- obj `REPORT` :7
    - .`_curveAgg` :8
    - .`_curveReport` :21
    - .`cmd_report` :92

**cv_smooth.js**
- obj `SMOOTH` :5
    - .`cmd_smooth` :6

### js/debug/ai/fidelity/

**fi_anim.js**
- obj `ANIM` :8
    - .`_animTest` :10

### js/debug/ai/grow/

**gr_plan.js**
- const `GROW_BUDGET_MS` :12
- const `GROW_HARD_MS` :13
- obj `GROW_PROFILES` :29
    - .`score` :51
    - .`score` :59
    - .`score` :67
    - .`score` :77
    - .`score` :88
    - .`score` :97
- obj `ALIAS` :106
- fn `growParse` :122
- const `VISUAL_HINT` :165
- fn `growVisualKnobs` :167

**gr_search.js**
- const `SETTLE` :9
- const `FRAMES` :10
- const `LEG_MS` :11
- obj `GROW_SEARCH` :13
    - .`_growQuality` :19
    - .`_growLeg` :34
    - .`_growFloor` :61
    - .`_growProbe` :77
    - .`_growSearch` :116

### js/debug/ai/hello/

**he_raw.js**
- const `RAW` :16
- obj `HELLO_RAW` :30
    - .`_rawApply` :36
    - .`_rawVerify` :53
    - .`_rawUnclassified` :69
    - .`_rawReport` :81

**he_sweep.js**
- const `SWEEP_SETTLE` :9
- const `SWEEP_FRAMES` :10
- const `SWEEP_MAX_MS` :11
- const `MIN_EFFECT_MS` :16
- obj `HELLO_SWEEP` :18
    - .`_sweepAtLoad` :23
    - .`_sweepReport` :93

### js/debug/ai/history/

**hs_panel.js**
- obj `VERDICT` :16
- fn `_f` :21
- fn `_mins` :22
- obj `GROUPERS` :25
- obj `HS_PANEL` :32
    - .`_historyTap` :37
    - .`_hsSheet` :39
    - .`_hsFill` :105
    - .`_hsRow` :162

### js/debug/ai/learn/

**ma_ai-examples.js**
- const `AI_EXAMPLES` :18

**ma_ai-voices.js**
- obj `AI_VOICES` :19
- fn `voiceList` :43
- fn `voiceRender` :50

### js/debug/ai/legend/

**lg_page.js**
- const `LEVELS` :39
- fn `entryFor` :84
- fn `buildLegend` :114

**lg_view.js**
- const `LS_LEVEL` :30
- obj `LEVEL_LABEL` :32
- obj `LegendView` :34
    - .`isOpen` :37
    - .`open` :45
    - .`close` :51
    - .`toggle` :52
    - .`_build` :54
    - .`_renderLevel` :130
    - .`_toc` :177
    - .`_wireScroll` :208

### js/debug/ai/legend/wiki/

**lw_ab.js**
- const `AB_DIVE` :9

**lw_avg.js**
- const `AVG_DIVE` :10

**lw_bands.js**
- const `BANDS_DIVE` :10

**lw_bench.js**
- const `BENCH_DIVE` :10

**lw_buttons.js**
- const `BUTTONS_DIVE` :10

**lw_bytes.js**
- const `BYTES_DIVE` :9
- fn `from` :47

**lw_caps.js**
- const `CAPS_DIVE` :9

**lw_carry.js**
- const `CARRY_DIVE` :12

**lw_clip.js**
- const `CLIP_DIVE` :13

**lw_cls.js**
- const `CLS_DIVE` :9

**lw_copy.js**
- const `COPY_DIVE` :9

**lw_coverage.js**
- const `COVERAGE_DIVE` :10

**lw_curve.js**
- const `CURVE_DIVE` :10

**lw_export.js**
- const `EXPORT_DIVE` :10

**lw_fidelity.js**
- const `FIDELITY_DIVE` :9

**lw_floor.js**
- const `FLOOR_DIVE` :10

**lw_flow.js**
- const `FLOW_DIVE` :9

**lw_frame.js**
- const `FRAME_DIVE` :10

**lw_gap.js**
- const `GAP_DIVE` :9

**lw_grow.js**
- const `GROW_DIVE` :11

**lw_hello.js**
- const `HELLO_DIVE` :9

**lw_help.js**
- const `HELP_DIVE` :9

**lw_history.js**
- const `HISTORY_DIVE` :9

**lw_hour.js**
- const `HOUR_DIVE` :10

**lw_index.js**
- obj `DEEP_DIVES` :150

**lw_ink.js**
- const `INK_DIVE` :10

**lw_intent.js**
- const `INTENT_DIVE` :10

**lw_js.js**
- const `JS_DIVE` :10

**lw_knob.js**
- const `KNOB_DIVE` :10

**lw_knobs.js**
- const `KNOBS_DIVE` :9

**lw_layout.js**
- const `LAYOUT_DIVE` :9

**lw_learn.js**
- const `LEARN_DIVE` :10

**lw_ledger.js**
- const `LEDGER_DIVE` :10

**lw_legend.js**
- const `LEGEND_DIVE` :8

**lw_man.js**
- const `MAN_DIVE` :9

**lw_mask.js**
- const `MASK_DIVE` :12

**lw_mx.js**
- const `MX_DIVE` :10

**lw_page.js**
- const `PAGE_DIVE` :9

**lw_panels.js**
- const `PANELS_DIVE` :9

**lw_pianos.js**
- const `PIANOS_DIVE` :10

**lw_pixels.js**
- const `PIXELS_DIVE` :10

**lw_power.js**
- const `POWER_DIVE` :9

**lw_predict.js**
- const `PREDICT_DIVE` :10

**lw_prime.js**
- const `PRIME_DIVE` :9

**lw_probe.js**
- const `PROBE_DIVE` :9

**lw_profile.js**
- const `PROFILE_DIVE` :10

**lw_rates.js**
- const `RATES_DIVE` :10

**lw_recipes.js**
- const `RECIPES_DIVE` :9

**lw_report.js**
- const `REPORT_DIVE` :11

**lw_reset.js**
- const `RESET_DIVE` :10

**lw_residue.js**
- const `RESIDUE_DIVE` :10

**lw_rest.js**
- const `REST_DIVE` :9

**lw_run.js**
- const `RUN_DIVE` :9

**lw_scale.js**
- const `SCALE_DIVE` :10

**lw_share.js**
- const `SHARE_DIVE` :9

**lw_sim.js**
- const `SIM_DIVE` :10

**lw_smooth.js**
- const `SMOOTH_DIVE` :10

**lw_spawn.js**
- const `SPAWN_DIVE` :10

**lw_split.js**
- const `SPLIT_DIVE` :8

**lw_stamp.js**
- const `STAMP_DIVE` :10

**lw_stars.js**
- const `STARS_DIVE` :10

**lw_stop.js**
- const `STOP_DIVE` :9

**lw_sweep.js**
- const `SWEEP_DIVE` :10

**lw_template.js**
- const `TEMPLATE_DIVE` :9

**lw_todo.js**
- const `TODO_DIVE` :10

**lw_touch.js**
- const `TOUCH_DIVE` :10

**lw_tree.js**
- const `TREE_DIVE` :9

**lw_version.js**
- const `VERSION_DIVE` :10

**lw_warm.js**
- const `WARM_DIVE` :9

### js/debug/ai/share/

**sh_confirm.js**
- obj `CONFIRM` :5
    - .`_shareConfirm` :7

**sh_paste.js**
- obj `PASTE` :3
    - .`_sharePaste` :5
    - .`_shareTap` :29

**sh_tray.js**
- obj `LABEL` :19
- fn `_kb` :26
- obj `TRAY` :28
    - .`_arm` :34
    - .`_trayList` :53
    - .`_trayDrop` :61
    - .`_trayPick` :73

**sh_where.js**
- obj `WHERE` :4
    - .`_whereIsIt` :6
    - .`cmd_caps` :31

### js/debug/ai/split/

**sp_feed.js**
- fn `feedRow` :24
- fn `progressLine` :32

**sp_view.js**
- obj `SplitView` :22
    - .`get isOn` :25
    - .`mount` :33
    - .`toggle` :59
    - .`feed` :73
    - .`setProgress` :82
    - .`clear` :87

### js/debug/ai/touch/

**tc_probe.js**
- const `HZ_MIN` :32
- const `HZ_MAX` :33
- const `TRIES` :34
- fn `jitterMs` :40
- fn `classify` :53
- obj `TouchProbe` :60
    - .`summarize` :92

**tc_routes.js**
- const `MIN_CLUSTER` :30
- const `MERGE_PX` :31
- const `_capturing` :33
- const `_points` :34
- const `_unbind` :35
- obj `TouchRoutes` :37
    - .`get capturing` :38
    - .`get count` :39
    - .`start` :47
    - .`stop` :58
    - .`points` :65
    - .`regions` :79

### js/debug/auto-tuner/

**at_consts.js**
- const `STORAGE_KEY` :3
- const `COOLDOWN_MS` :5
- const `SETTLE_MS` :6
- const `MEASURE_MS` :7
- const `KEEP_MARGIN` :8
- const `RESCUE_RATIO` :9
- const `RESCUE_GAP_MS` :10
- const `RESCUE_MAX` :11
- const `LIVE_EXCLUDE` :14
- const `WEIRD_VARS` :20
- const `WEIRD_EVERY` :21
- const `WEIRD_RANGES` :22

**at_reset.js**
- obj `RESET` :8
    - .`factoryReset` :10
    - .`get debugInfo` :33

**at_state.js**
- obj `STATE` :7
    - .`load` :25
    - .`save` :35
    - .`toggle` :47
    - .`start` :49
    - .`stop` :58
    - .`_livePool` :67
    - .`_flushFutures` :71

**at_step.js**
- obj `STEP` :8
    - .`_bump` :9
    - .`_rescue` :18
    - .`_enterPhase` :35
    - .`_step` :43

**at_trial.js**
- obj `TRIAL` :6
    - .`_pickKey` :8
    - .`_candidateFor` :19
    - .`_revertTrial` :26
    - .`_revertWeird` :39

**at_weird.js**
- obj `WEIRD` :6
    - .`_mutate` :8
    - .`rollWeird` :35
    - .`_beginWeird` :49

### js/debug/checks/

**ck_clip-probe.js**
- const `BLOCK` :14
- const `LADDER` :15
- const `RUNS` :16
- const `FILLER` :27
- fn `makePayload` :29
- fn `readPayload` :52
- fn `clipCaps` :80
- const `BLINDSPOT` :111
- fn `runLadder` :120
- obj `ClipProbe` :179
    - .`get debugInfo` :182
- method `mode` :90

### js/debug/console-view/

**cv_master.js**
- obj `master` :4
    - .`_masterStepBy` :5
    - .`_applyMaster` :11
    - .`_paintMaster` :28

**cv_rows.js**
- obj `rows` :9
    - .`_buildRows` :10
    - .`step` :77
    - .`_paintBadge` :114
    - .`_paintRow` :120
    - .`_fillDesc` :137
    - .`_toggleDesc` :162
    - .`_flipToggle` :175
    - .`_isManual` :183
    - .`_fmt` :187

**cv_shell.js**
- obj `shell` :7
    - .`get _consoleMode` :14
    - .`get _statsMode` :16
    - .`get _guiEditMode` :18
    - .`init` :24
    - .`setScale` :94
    - .`_layout` :100
    - .`_waitForConfig` :133

**cv_slider.js**
- obj `slider` :5
    - .`_toggleSlider` :6
    - .`dp` :19
    - .`_syncSlider` :67
    - .`_animSlider` :75
    - .`_commitSlider` :92
    - .`_paintSlider` :102
    - .`_tune` :122
    - .`_captureBaseline` :132
    - .`_reskinSliders` :138

**cv_sync.js**
- obj `sync` :6
    - .`onPageChange` :7
    - .`_updateTabs` :12
    - .`toggleMode` :20
    - .`sync` :40
    - .`_refreshOnce` :57

**cv_util.js**
- const `CSS` :11

### js/debug/controls/

**cn_button.js**
- obj `ButtonControl` :8
    - .`render` :9
    - .`hitTest` :47
    - .`getBounds` :58

**cn_checkbox.js**
- obj `CheckboxControl` :7
    - .`render` :8
    - .`hitTest` :43
    - .`getBounds` :51

**cn_color.js**
- obj `ColorPickerControl` :8
    - .`render` :9
    - .`hitTest` :65
    - .`getBounds` :91
    - .`_defaultPalette` :99

**cn_dropdown.js**
- obj `DropdownControl` :8
    - .`render` :9
    - .`hitTest` :75
    - .`getBounds` :95
    - .`_getLabel` :101
    - .`_getValue` :107

**cn_knob.js**
- obj `KnobControl` :9
    - .`render` :10
    - .`hitTest` :48
    - .`getBounds` :58

**cn_metrics.js**
- const `BTN_W` :6
- const `BTN_H` :7
- const `BTN_GAP` :8
- const `SLIDER_H` :9
- const `SLIDER_THUMB_R` :10
- fn `knobR` :12
- const `DROPDOWN_H` :13
- const `DROPDOWN_ITEM_H` :14
- const `CHECKBOX_SIZE` :15
- const `COLOR_SWATCH_W` :16
- const `COLOR_PALETTE_COLS` :17
- const `COLOR_PALETTE_ITEM_SIZE` :18
- fn `drawRoundedRect` :21

**cn_renderer.js**
- obj `ControlRenderer` :14
    - .`render` :15
    - .`hitTest` :29
    - .`getBounds` :43

**cn_reset-button.js**
- obj `ResetButtonControl` :7
    - .`render` :8
    - .`hitTest` :36
    - .`getBounds` :44

**cn_slider.js**
- obj `SliderControl` :8
    - .`render` :9
    - .`hitTest` :50
    - .`getBounds` :70

**cn_type.js**
- obj `ControlType` :3

**cn_wide-button.js**
- const `WIDE_BTN_H` :7
- const `WIDE_BTN_GAP` :8
- obj `WideButtonControl` :10
    - .`render` :11
    - .`hitTest` :57
    - .`getBounds` :73

### js/debug/

**de_ai-console.js**
- const `PARTS` :43
- const `_seen` :45
- obj `_asm` :54
- const `AiConsole` :56

**de_ai-plan.js**
- obj `SYM` :4
- obj `SPEC` :7
- obj `FACT_LABEL` :33
- obj `Plan` :39
    - .`begin` :48
    - .`revokes` :65
    - .`assume` :71
    - .`gate` :82
    - .`settle` :107
    - .`skip` :145
    - .`threw` :154
    - .`_world` :164
    - .`_check` :173
    - .`report` :196

**de_auto-tuner.js**
- const `PARTS` :10
- const `_seenKeys` :12
- obj `_asm` :13
- const `AutoTuner` :22

**de_bench-schedule.js**
- const `KEY` :4
- const `DAY` :5
- const `TESTS` :8
- const `BY_ID` :14
- fn `_blank` :16
- fn `_read` :20
- fn `_write` :33
- obj `BenchSchedule` :38
    - .`get cycleDays` :43
    - .`setCycle` :45
    - .`mark` :52
    - .`reached` :58
    - .`device` :59
    - .`stampable` :60
    - .`refused` :61
    - .`noAddress` :62
    - .`clear` :69
    - .`status` :76
    - .`overdue` :93
    - .`dueLine` :97
    - .`ledgerText` :110
    - .`exportBlock` :133

**de_benchmark.js**
- const `STORAGE_KEY` :15
- const `FILE_URL` :16
- const `TIERS` :19
- obj `MODES` :22
- const `SESSION_MS` :29
- const `VERDICT_RESERVE` :30
- const `TARGET_RATIO` :33
- fn `TARGET_FPS` :34
- const `FLOOR_FPS` :37
- const `MAX_LIVE_PARTICLES` :40
- const `SKIP_KEYS_LIST` :43
- const `SUBJECTS` :46
- const `ALL_KNOBS` :65
- const `CORE_KEYS` :66
- const `ROTATION_EXCLUDE_PREFIX` :69
- const `ROTATION_EXCLUDE_KEYS` :70
- const `ROTATION_PER_SESSION` :80
- fn `_autoLadder` :83
- const `autoLadder` :89
- const `SKIP_KEYS` :92
- fn `_raf` :95
- fn `_waitFrames` :96
- obj `Benchmark` :98
    - .`stop` :108
    - .`_cut` :110
    - .`_liveStrip` :112
    - .`signature` :116
    - .`_setStatus` :127
    - .`_timeLeft` :133
    - .`_timeText` :134
    - .`load` :139
    - .`_fallbackToBase` :177
    - .`_applyPreferences` :182
    - .`_buildPreferences` :193
    - .`save` :212
    - .`_clearBodies` :227
    - .`_viewRect` :234
    - .`_spawnTo` :244
    - .`_measure` :271
    - .`_eligibleRotationKeys` :283
    - .`tunableKeys` :298
    - .`_rotationQueue` :302
    - .`_session` :313
    - .`get tierCount` :388
    - .`get modes` :389
    - .`run` :391
    - .`get info` :497
    - .`get debugInfo` :509

**de_button-rebind.js**
- const `GG_BIND_KEY` :5
- const `OFFER_MS` :6
- const `ROWS_VISIBLE` :7
- const `ACTIONS` :10
- const `_bindings` :34
- fn `_load` :36
- fn `_save` :42
- obj `_ui` :47
- fn `_label` :56
- fn `_gestureName` :57
- obj `ButtonRebind` :59
    - .`resolve` :62
    - .`run` :69
    - .`offer` :76
    - .`close` :84
    - .`get isOpen` :86
    - .`tick` :88
    - .`render` :93
    - .`handleDown` :175
    - .`get bindings` :203
    - .`get actions` :204
    - .`unbind` :205
- fn `_chrome` :208
- fn `_button` :218

**de_check-list.js**
- const `LS_KEY` :4
- obj `CheckList` :6
    - .`_load` :16
    - .`_save` :26
    - .`ensure` :32
    - .`get items` :46
    - .`get counts` :54
    - .`get isOpen` :60
    - .`toggle` :62
    - .`open` :64
    - .`close` :71
    - .`_mount` :76
    - .`_render` :85
    - .`_row` :160
    - .`buildPlan` :221
    - .`markAuto` :250
    - .`sendToAi` :258
    - .`_toast` :288
    - .`getDebugInfo` :296

**de_console-view.js**
- const `PARTS` :11
- const `_seen` :13
- obj `_asm` :22
- const `ConsoleView` :24

**de_controls.js**

**de_draw-call-counter.js**
- fn `_debugOn` :4
- obj `DrawCallCounter` :12
    - .`beginFrame` :23
    - .`countPass` :30
    - .`endFrame` :41
    - .`reset` :67
- const `DRAW_METHODS` :81
- const `PATH_METHODS` :85
- const `ALL_TRACKED` :90
- class `PassProbe` :92
    - .`constructor` :93
    - .`get` :108
    - .`set` :121

**de_export-config.js**
- const `PARTS` :9
- const `_seenKeys` :11
- obj `_asm` :12
- const `ExportConfig` :21

**de_fps-counter.js**
- const `RING` :4
- obj `FpsCounter` :7
    - .`paint` :35
    - .`tick` :40
    - .`reset` :86
    - .`get debugInfo` :102

**de_fps-detail.js**
- const `BEAT_MS` :17
- fn `readState` :33
- fn `isRaw` :66
- fn `fmtDelta` :83
- obj `FpsDetail` :88
    - .`sample` :97
    - .`reset` :133
    - .`get debugInfo` :140

**de_fps-piano.js**

**de_ghost-view.js**
- const `PSTRIDE` :8
- obj `GhostView` :10
    - .`get on` :13
    - .`get steps` :14
    - .`get stride` :15
    - .`get alpha` :16
    - .`get mode` :18
    - .`render` :20
    - .`_draw` :28
    - .`getDebugInfo` :83

**de_graph-bake.js**
- const `FRAME_CHOICES` :8
- const `DIV_CHOICES` :9
- fn `_makeCanvas` :11
- class `Bake` :18
    - .`constructor` :19
    - .`get ready` :32
    - .`get progress` :33
    - .`get seconds` :35
    - .`ensure` :39
    - .`_queue` :73
    - .`fn` :83
    - .`_bakeOne` :94
    - .`get frameIndex` :105
    - .`play` :111
    - .`drawVeil` :125
- obj `GraphBake` :146
    - .`get on` :150
    - .`ensure` :152
    - .`cycleFrames` :162
    - .`secondsFor` :169

**de_graph-panel.js**
- const `_seq` :8
- class `GraphPanel` :10
    - .`constructor` :11
    - .`refreshView` :37
    - .`get graphData` :42
    - .`series` :54
    - .`packs` :55
    - .`get summaryValue` :65
    - .`onLongPress` :72
    - .`computeLayout` :80

**de_ink.js**
- const `DEFAULT_ACCENT` :27
- const `LS_KEY` :28
- const `_accent` :30
- const `_cache` :31
- fn `accent` :53
- fn `accentRgb` :60
- fn `setAccent` :66
- fn `resetAccent` :79
- fn `_store` :85
- fn `inkInfo` :94
- obj `DeInk` :98

**de_knob-info.js**
- obj `_MAP` :3
- obj `KnobInfo` :175
    - .`get` :177
    - .`has` :182
    - .`get count` :183

**de_knob-manual.js**
- obj `_M` :9
- obj `KnobManual` :11
    - .`get` :12
    - .`has` :17
    - .`get count` :18

**de_knob-master.js**
- const `_open` :30
- const `_keyHandler` :31
- fn `bindKeys` :43
- fn `onBlur` :55
- fn `unbindKeys` :62
- obj `KnobMaster` :71
    - .`get open` :72
    - .`show` :74
    - .`onTap` :78
    - .`onLong` :79
    - .`hide` :91
    - .`toggleDoubleClick` :101
    - .`toggleShift` :107
    - .`toggleCtrl` :108
    - .`pinSelection` :111
    - .`report` :117

**de_map-overlays.js**
- const `HUES` :8
- obj `MapOverlays` :10
    - .`names` :18
    - .`isOn` :24
    - .`toggle` :25
    - .`allOff` :26
    - .`get activeCount` :28
    - .`get debugInfo` :34
    - .`render` :43
    - .`_drawRenter` :63

**de_master-slider-renderer.js**
- const `THUMB_H` :7
- const `FALLBACK_GAP` :8
- const `FAN_CLEARANCE_FALLBACK` :10
- fn `_rrPath` :13
- obj `MasterSliderRenderer` :24
    - .`isActive` :30
    - .`computeBounds` :43
    - .`render` :83
    - .`hitTest` :154
    - .`handlePointerDown` :165
    - .`handlePointerMove` :174
    - .`handlePointerUp` :183
    - .`get isDragging` :193

**de_memos.js**
- const `STORE_KEY` :4
- const `SAVE_DEBOUNCE_MS` :5
- obj `_data` :7
- const `_timer` :8
- const `_warned` :9
- const `_styled` :10
- fn `_load` :12
- fn `_writeNow` :18
- fn `_schedule` :31
- fn `_injectStyle` :45
- obj `Memos` :72
    - .`get` :76
    - .`has` :78
    - .`all` :80
    - .`set` :82
    - .`flush` :88
    - .`clear` :90
    - .`attach` :92

**de_ops-ledger.js**
- const `METRICS` :5
- const `_dims` :7
- const `_counters` :8
- const `_ledger` :9
- obj `_last` :10
- const `_frames` :11
- fn `_bucketRec` :13
- obj `OpsLedger` :26
    - .`registerDimension` :29
    - .`registerCounter` :33
    - .`sample` :37
    - .`enqueued` :43
    - .`completed` :44
    - .`tossed` :45
    - .`expired` :46
    - .`stale` :47
    - .`coalesced` :48
    - .`failed` :49
    - .`report` :77
    - .`currentBucket` :85
    - .`line` :91
    - .`get lines` :98
    - .`get dimensions` :104
    - .`get frames` :105
    - .`getDebugInfo` :107
    - .`reset` :113

**de_panel-arrange.js**
- const `MIN_GAP` :6
- const `SAMPLES` :7
- const `EASE` :8
- const `STOP_EPS` :9
- const `DEF_W` :10
- const `DEF_H` :11
- const `EJECT_PASSES` :12
- obj `PanelArrange` :14
    - .`sample` :19
    - .`clearTraj` :24
    - .`_avgDir` :26
    - .`gridSize` :34
    - .`_rect` :40
    - .`_overlap` :42
    - .`settle` :49
    - .`_eject` :80
    - .`_glide` :112
    - .`_step` :116
    - .`cancel` :137

**de_panel-info.js**
- const `FONT_KEY` :6
- const `BASE_URL` :7
- const `FALLBACK` :8
- const `ROW_H` :9
- const `PAD` :10
- obj `PanelInfo` :12
    - .`init` :17
    - .`toggle` :24
    - .`_ensureDesc` :31
    - .`descFor` :49
    - .`_rowH` :54
    - .`_rowY` :55
    - .`contentHeight` :57
    - .`_ensureCanvas` :62
    - .`drawPage` :107
    - .`hitTest` :138
    - .`copy` :149
    - .`fontDelta` :162

**de_panel-master.js**
- const `PARTS` :8
- const `_seenKeys` :10
- obj `_asm` :11
- const `PanelMasterSlider` :20

**de_panel-snap-guides.js**
- const `MASTER_SLIDER_PAD` :6
- const `MASTER_SLIDER_W` :7
- const `RIGHT_EDGE_RESERVE` :8
- const `MIN_GAP` :10
- const `SNAP_THRESHOLD` :11
- const `ARC_RADIUS` :12
- const `GUIDE_COLOR_HIT` :13
- const `GRID_COLOR` :14
- const `ARC_COLOR` :15
- fn `makeCanvas` :17
- obj `PanelSnapGuides` :24
    - .`rebuild` :33
    - .`_hitLines` :73
    - .`getImage` :88
    - .`invalidate` :148
    - .`clear` :152

**de_panel-style.js**
- obj `BASE` :7
- fn `clamp` :21
- fn `num` :22
- obj `PanelStyle` :28
    - .`apply` :31
- fn `round1` :61
- fn `headerIcons` :64

**de_panel-trail.js**
- fn `makeCanvas` :6
- obj `PanelTrail` :13
    - .`_panelKey` :25
    - .`_transformKey` :32
    - .`_ensure` :38
    - .`_applyTransform` :49
    - .`_stamp` :62
    - .`_rect` :72
    - .`_hits` :81
    - .`draw` :86
    - .`invalidate` :160

**de_panel.js**
- class `Panel` :17
    - .`constructor` :18
- const `PARTS` :70
- const `_seen` :76

**de_physics-counter.js**
- fn `_debugOn` :4
- obj `PhysicsCounter` :12
    - .`active` :58
    - .`add` :60
    - .`get total` :65
    - .`reset` :71

**de_router.js**
- const `PARTS` :14
- const `_seen` :16
- obj `_asm` :25
- const `DebugRouter` :27

**de_sat-blobs.js**
- const `BLOB` :6
- const `GAP` :7
- const `PAD` :8
- fn `_view` :10
- obj `SatBlobs` :20
    - .`isOpenFor` :25
    - .`close` :27
    - .`open` :38

**de_selection-panel-extras.js**
- const `PARTS` :9
- const `_seenKeys` :11
- obj `_asm` :12
- const `SelectionPanelExtras` :21

**de_selection-vitals.js**
- fn `compute` :6
- obj `SelectionVitals` :37
    - .`get count` :38
    - .`get label` :40
    - .`get mass` :44
    - .`get radius` :45
    - .`get heatPct` :46
    - .`get speed` :47
    - .`get sunDist` :48
    - .`get sunTag` :49
    - .`get worldX` :52
    - .`get worldY` :53

**de_slider-atlas.js**
- const `FRAMES` :9
- obj `H` :12
- obj `V` :13
- obj `ROT` :15
- fn `_clampScale` :17
- fn `_sliderScale` :20
- fn `_knobScale` :24
- fn `_baseDpr` :28
- fn `_dprSlider` :32
- fn `_dprKnob` :33
- fn `_mkCanvas` :35
- fn `_rr` :44
- fn `_bakeHorizontal` :56
- fn `_bakeVertical` :101
- fn `_bakeRotary` :143
- obj `SliderAtlas` :182
    - .`ensure` :191
    - .`horizontal` :208
    - .`vertical` :209
    - .`rotary` :210
- method `frameOffsetY` :95
- method `frameIndex` :96
- method `lineSrc` :136
- method `frameSrc` :137
- method `frameIndex` :138
- method `frameSrc` :177
- method `frameIndex` :178

**de_stat-charts.js**
- const `CHART_TYPES` :4
- const `TAU` :6
- fn `_bounds` :8
- fn `_palette` :19
- fn `drawLine` :29
- fn `drawColumns` :47
- fn `drawRows` :66
- fn `drawPie` :85
- fn `_barData` :118
- fn `_empty` :125
- obj `_RENDERERS` :135
- obj `StatCharts` :137
    - .`draw` :141
    - .`next` :145

**de_state.js**
- obj `DEBUG_STATE` :4
    - .`setDpr` :20

**de_stats-editor.js**
- const `OPS` :7
- const `UNITS` :15
- const `REDUCERS` :16
- obj `CSS` :18
- fn `_el` :30
- fn `_select` :37
- fn `_sourceSelect` :51
- obj `StatsEditor` :83
    - .`targetRow` :85
    - .`close` :98
    - .`open` :102

**de_stats-export.js**
- const `TAB` :7
- fn `_row` :9
- obj `StatsExport` :14
    - .`device` :16
    - .`ua` :23
    - .`run` :27
    - .`readingsTsv` :39
    - .`probesTsv` :54
    - .`stampTsv` :71
    - .`text` :78
    - .`copy` :86
    - .`download` :99
    - .`sheet` :124

**de_stats-lab.js**
- const `PARTS` :9
- const `_seenKeys` :11
- obj `_asm` :12
- const `StatsLab` :21

**de_stats.js**
- const `CAP` :4
- class `Ring` :6
    - .`constructor` :7
    - .`push` :13
    - .`get cur` :19
    - .`series` :21
    - .`summary` :27
- obj `Stats` :41
    - .`ring` :45
    - .`push` :51
    - .`tick` :53
    - .`series` :65
    - .`summary` :67
    - .`get debugInfo` :72
    - .`drawSparkline` :83

**de_status-badges.js**
- const `_card` :6
- fn `showCard` :8
- fn `closeCard` :26
- fn `esc` :30
- obj `BootBadge` :33
    - .`_count` :34
    - .`get total` :37
    - .`get waiting` :38
    - .`get live` :39
    - .`get failed` :40
    - .`get ready` :42
    - .`face` :44
    - .`say` :50
    - .`show` :61
- obj `BatteryBadge` :103
    - .`init` :111
    - .`get pct` :133
    - .`face` :135
    - .`say` :142
    - .`show` :152

**de_tetris-fan.js**
- const `BLOB` :10
- obj `CATEGORY` :13
- const `CAT_ORDER` :21
- obj `PROBE_OF` :24
- obj `TetrisFan` :32
    - .`get isOpen` :38
    - .`close` :40
    - .`toggle` :49
    - .`_blob` :55
    - .`open` :98
    - .`_openSort` :174
    - .`_openSizing` :195
    - .`_visible` :220
    - .`_shelfPack` :222
    - .`_arrangeSequential` :236
    - .`_bakedLayout` :253
    - .`_arrangeSorted` :264
    - .`_arrangeCategorized` :269
    - .`_ratioStep` :296

**de_trail-profiles.js**
- obj `TRAIL_PROFILES` :5
- const `KEYS` :12
- obj `TrailProfiles` :14
    - .`applyProfile` :17
    - .`resetAll` :25
    - .`get activeProfile` :32
    - .`get profiles` :45

**de_trajectory-preview.js**
- const `SOFT_SUN` :9
- const `SOFT_PLANET` :10
- obj `TrajectoryPreview` :12
    - .`get enabled` :26
    - .`beginIfChanged` :28
    - .`update` :46
    - .`getPathPoints` :119
    - .`commit` :130
    - .`cancel` :164
    - .`_reset` :169

**de_vsync-probe.js**
- const `RING` :6
- obj `VsyncProbe` :8
    - .`drew` :42
    - .`drawIntervals` :52
    - .`beginFrame` :65
    - .`endFrame` :95
    - .`_pingContention` :114
    - .`bands` :131
    - .`rings` :178
    - .`ringMeans` :204
    - .`reset` :217
    - .`get verdict` :228
    - .`get debugInfo` :246
    - .`series` :264

**de_work-wheel.js**
- const `PARTS` :13
- const `_seen` :15
- obj `_asm` :24
- const `WorkWheel` :26

### js/debug/export-config/

**ec_capture.js**
- obj `CAPTURE` :7
    - .`get captureMs` :23
    - .`get bodyCount` :28
    - .`capture` :33
    - .`sample` :49
    - .`clearHistory` :82
    - .`captureStats` :84
    - .`frames` :95
    - .`get historyInfo` :124

**ec_deliver.js**
- obj `DELIVER` :3
    - .`copy` :5
    - .`_fallbackCopy` :22
    - .`get isWebView` :41
    - .`download` :47
    - .`sheet` :70

**ec_num.js**
- fn `_num` :4

**ec_report.js**
- obj `REPORT` :11
    - .`changed` :13
    - .`manualKeys` :23
    - .`runtime` :29
    - .`device` :62
    - .`ua` :69
    - .`snapshot` :73
    - .`full` :95
    - .`text` :104

**ec_triggers.js**
- obj `TRIGGERS` :6
    - .`get triggerCapture` :9
    - .`set triggerCapture` :10
    - .`get triggerSheet` :19
    - .`set triggerSheet` :20
    - .`get trigger` :27
    - .`set trigger` :28
    - .`get triggerFull` :33
    - .`set triggerFull` :34
    - .`get triggerDownload` :39
    - .`set triggerDownload` :40
    - .`get debugInfo` :45

### js/debug/flow/

**fl_model.js**
- const `ORDER` :41
- const `ORDER_LABELS` :92
- const `LANES` :100
- const `LANE_IDS` :108
- fn `laneOf` :109
- fn `addressOf` :122
- fn `childrenOf` :141
- const `REF_STEP` :174
- fn `snapshot` :176
- fn `explain` :268
- obj `FlowModel` :281
    - .`get debugInfo` :283

**fl_port.js**
- const `SECTIONS` :26
- fn `sectionById` :31
- const `FLOW_HZ` :38
- fn `_interval` :39
- const `_hosts` :41
- const `_snap` :42
- const `_lastAt` :43
- obj `FlowPort` :45
    - .`claim` :59
    - .`release` :75
    - .`get hosted` :81
    - .`get snapshot` :82
    - .`render` :93
    - .`_prep` :116
    - .`_paintVerdict` :127
    - .`_paintGraph` :159
    - .`get debugInfo` :252

### js/debug/fps-piano/

**fp_actions.js**
- fn `litOf` :16
- fn `executeAction` :32
- fn `setFillFromDrag` :71
- fn `setAlphaFromDrag` :82
- fn `alphaT` :88
- fn `setCheckupFromTap` :92

**fp_board.js**
- const `SWEEP_STEPS` :26
- obj `_swatch` :27
- fn `_swatchOf` :34
- fn `drawBoard` :37

**fp_const.js**
- const `TRAIL` :4
- const `KEY_CAP` :5
- const `KEY_LABEL` :6
- const `SUB_DIVS` :35
- const `ORDER_CHIPS` :44
- fn `subGrid` :54
- const `SCREEN_RATES` :69
- const `SCREEN_MIN` :73
- const `SAVER_MAX` :83
- const `STANDARD_MIN` :84
- const `RATE_BANDS` :85
- const `SCREEN_MAX` :89
- const `SCREEN_UNCAPPED` :99
- const `INF_W` :100
- fn `cleanDivisors` :107
- const `TITLE_ROW_H` :113
- const `HZ_ROW_H` :114
- const `KNOB_LABEL_H` :115
- const `KNOB_CHIP_H` :116
- const `KNOB_ROW_GAP` :117
- const `KNOB_MIN_W` :118
- const `WIN_MIN_W` :120
- const `WIN_MIN_H` :121
- const `DOC_PAD` :122
- const `SIDE` :123
- const `CELL_GAP` :125
- const `MIN_CELL` :126
- const `MAX_CELL` :140
- const `FILL_ROW_H` :149
- const `SIM_STRIP_Y` :150
- const `SIM_STRIP_H` :151
- const `SIM_ROW_GAP` :152
- const `SUB_MIN_W` :153
- fn `simGrid` :159
- fn `simBlockH` :167
- fn `fillRowY` :172
- fn `boardHeadH` :176
- fn `simCount` :180
- const `SECTION_GAP` :184
- const `SECTION_PAD` :185
- const `SECTION_MIN_W` :186
- const `SECTION_H` :187
- const `ALPHA_H` :188
- const `BUTTON_H` :190
- const `BUTTON_GAP` :191
- const `CHIP_GAP` :192
- const `AUTO_W` :193
- const `VALUE_W` :194
- const `SLIDER_H` :195
- fn `knobGrid` :202
- fn `knobBlockH` :210
- const `TAB_ROW_H` :225
- const `HEAD_TOP` :226
- fn `titleH` :228
- fn `chromeH` :238
- const `TAP_SLOP` :242
- const `CHIP_SLOP` :243
- const `PAINT_STEP` :244
- method `w` :164
- method `w` :207

**fp_doc.js**
- const `INFO` :14
- const `LEGEND` :25
- fn `drawItems` :31
- fn `drawPanels` :106
- fn `drawDocument` :158

**fp_header.js**
- fn `drawHeader` :11

**fp_input.js**
- fn `capture` :12
- fn `sliderTo` :16
- fn `handleDown` :23
- fn `handleMove` :105
- fn `handleUp` :142

**fp_layout.js**
- fn `boardCols` :27
- fn `boardShape` :45
- fn `sectionColumns` :59
- fn `buttonGrid` :65
- fn `docMetrics` :81
- fn `metricsForWidth` :110
- fn `layout` :117
- fn `ty` :130
- fn `section` :132
- fn `button` :135
- fn `controlLayout` :138

**fp_paint.js**
- obj `INK` :13
- fn `scaler` :33
- fn `fonter` :35
- fn `roundRect` :40
- fn `easeIn` :45
- fn `easeOut` :46
- fn `fadeAlpha` :48
- fn `chip` :55

**fp_piano.js**
- fn `prepare` :25
- fn `signature` :35
- obj `FpsPiano` :46
    - .`get isOpen` :47
    - .`get tab` :57
    - .`get tabs` :58
    - .`setTab` :59
    - .`get virtualFps` :68
    - .`get screenHz` :69
    - .`get checkupHz` :70
    - .`open` :72
    - .`close` :81
    - .`toggle` :93
    - .`render` :98

**fp_port.js**
- const `SECTIONS` :26
- fn `sectionById` :44
- const `_hosts` :51
- obj `PianoPort` :53
    - .`claim` :60
    - .`release` :76
    - .`get hosted` :82
    - .`render` :93
    - .`_one` :118
    - .`_tooSmall` :150
    - .`_board` :162
    - .`_header` :172
    - .`_reader` :186
    - .`get debugInfo` :198

**fp_rects.js**
- fn `headerGeom` :16
- fn `knobCells` :35
- fn `simGeom` :59
- fn `simCell` :71
- fn `fillGeom` :82
- fn `subCells` :92
- fn `headerRects` :100
- fn `simRects` :113
- fn `fillRects` :125
- fn `boardRects` :132
- fn `makeRects` :153
- const `PASSIVE` :193
- fn `hitRect` :195
- fn `hitButton` :204
- fn `pointer` :213
- method `sw` :96
- method `sh` :97

**fp_screen.js**
- const `KNOB` :7
- fn `panelHz` :15
- fn `sliderTop` :22
- fn `clampHz` :34
- fn `realHz` :41
- fn `screenRate` :45
- fn `isAuto` :49
- fn `isUncapped` :59
- fn `setUncapped` :64
- fn `isOverReal` :68
- fn `setScreenHz` :85
- fn `autoScreenHz` :89
- fn `toggleAuto` :93
- fn `hzToT` :103
- fn `realT` :109
- fn `tToHz` :113

**fp_state.js**
- obj `PS` :7
- fn `invalidate` :38
- const `_vp` :43
- fn `viewportChanged` :45
- fn `bottomLimit` :47
- fn `viewport` :56
- const `GUI_GAP` :70
- fn `freeSpan` :85
- fn `resetWindow` :106
- fn `ensureWindow` :124

**fp_stats.js**
- fn `slotState` :13
- fn `stats` :20
- method `regionGrid` :42

**fp_tabs.js**
- const `TABS` :28
- fn `tabIndex` :35
- fn `tabGeom` :44
- fn `drawTabs` :53
- fn `rowsFor` :91
- fn `drawReader` :131

**fp_temporal.js**
- fn `clampDiv` :13
- fn `subDiv` :24
- fn `defaultSim` :28
- fn `clampSim` :32
- fn `buildOffsets` :39
- fn `recomputeAllOn` :47
- fn `rebuildTemporal` :53
- fn `applyPatternToPulse` :73
- fn `syncFromPulse` :88
- fn `applyPreset` :104
- fn `setSubDiv` :143
- fn `setSimFps` :149
- fn `setTemporalCell` :157
- fn `keyIsPainted` :167

### js/debug/history/

**hi_store.js**
- const `LS_KEY` :6
- const `LS_SEEN` :7
- const `DAY` :8
- obj `RETENTION` :11
- fn `_read` :13
- fn `_write` :17
- obj `History` :22
    - .`add` :25
    - .`all` :55
    - .`delta` :67
    - .`sorted` :109
    - .`date` :116
    - .`size` :117
    - .`version` :118
    - .`duration` :119
    - .`better` :121
    - .`facets` :127
    - .`backupDue` :136
    - .`backupDone` :146
    - .`clear` :148
    - .`get stats` :150

**hi_todo.js**
- const `LS_KEY` :6
- const `CATEGORIES` :9
- const `SETTLE` :25
- const `VERDICTS` :32
- fn `_read` :34
- fn `_write` :38
- obj `TodoBank` :43
    - .`add` :45
    - .`verify` :71
    - .`toggle` :88
    - .`check` :103
    - .`setSettle` :123
    - .`bySettle` :134
    - .`remove` :142
    - .`all` :147
    - .`byVersion` :149
    - .`byCategory` :157
    - .`get stats` :164

### js/debug/knob-manual/

**km_power.js**
- obj `POWER` :3

**km_surface.js**
- obj `SURFACE` :3

**km_systems.js**
- obj `SYSTEMS` :3

### js/debug/knob-master/

**km_catalog.js**
- const `_rows` :36
- const `_built` :37
- const `_orphans` :38
- fn `deriveSpec` :46
- fn `entryOf` :56
- obj `KnobCatalog` :61
    - .`get built` :62
    - .`get orphans` :63
    - .`get count` :64
    - .`build` :70
    - .`list` :109
    - .`get` :110
    - .`panels` :113
    - .`value` :125
    - .`isManual` :130
    - .`isDefault` :135

**km_desc.js**
- obj `KM_DESC` :23
    - .`_clip` :28
    - .`_descDraw` :45

**km_input.js**
- const `SLOP` :35
- const `LONG_MS` :36
- const `_down` :38
- const `_timer` :39
- obj `_handlers` :40
- fn `now` :42
- fn `clearTimer` :44
- obj `KnobInput` :48
    - .`bind` :55
    - .`down` :57
    - .`move` :67
    - .`up` :81
    - .`cancel` :93
    - .`get active` :95
    - .`get dragging` :96
    - .`get key` :97

**km_master.js**
- const `GROUP_PREFIX` :49
- const `MASTER_MIN` :50
- const `MASTER_MAX` :51
- const `NEUTRAL` :52
- fn `gainToFrac` :67
- fn `fracToGain` :73
- const `ROOT` :80
- const `LS_GAINS` :97
- obj `KnobMasters` :99
    - .`build` :109
    - .`save` :158
    - .`load` :180
    - .`sections` :195
    - .`section` :196
    - .`gain` :199
    - .`setGain` :200
    - .`frac` :206
    - .`setFrac` :207
    - .`rootGain` :209
    - .`setRootGain` :210
    - .`label` :216
    - .`report` :221

**km_page.js**
- const `PAD` :74
- const `STRIP_H` :75
- const `CELL_MIN` :76
- const `NAME_H` :77
- const `PIN_R` :78
- const `BADGE_W` :79
- const `MASTER_D` :80
- const `MASTER_W` :81
- const `MASTER_TRAVEL` :82
- fn `baseDpr` :84
- const `_dpr` :87
- fn `S` :88
- fn `FONT` :89
- fn `MONO` :90
- const `LS_OPEN` :97
- const `_scroll` :99
- const `_rows` :100
- const `_desc` :101
- const `_open` :102
- fn `openSet` :104
- fn `saveOpen` :113
- fn `frac` :123
- fn `sectionsOf` :139
- obj `KnobPage` :154
    - .`get scroll` :155
    - .`setScroll` :156
    - .`showDesc` :161
    - .`hideDesc` :162
    - .`get descKey` :163
    - .`toggle` :169
    - .`isOpen` :176
    - .`collapseAll` :177
    - .`contentHeight` :179
    - .`_metrics` :197
    - .`isOpen` :201
    - .`layout` :205
    - .`hitHeader` :239
    - .`hitMaster` :261
    - .`masterDrag` :291
    - .`masterReset` :298
    - .`hit` :301
    - .`draw` :314

**km_pin.js**
- const `KEY` :25
- const `_pins` :27
- const `_dropped` :28
- const `listeners` :29
- fn `emit` :30
- fn `save` :32
- obj `KnobPins` :36
    - .`load` :39
    - .`get dropped` :57
    - .`has` :59
    - .`list` :60
    - .`get count` :61
    - .`toggle` :64
    - .`pinAll` :71
    - .`clear` :78
    - .`move` :84
    - .`onChange` :94

**km_probe.js**
- obj `LABELS` :42
- const `_on` :62
- obj `KnobProbe` :64
    - .`label` :65
    - .`mapped` :66
    - .`isOn` :68
    - .`toggle` :71
    - .`allOff` :78
    - .`get count` :79
    - .`badge` :89
    - .`calls` :101

**km_select.js**
- const `_sel` :40
- const `_order` :41
- const `_requireDouble` :42
- const `_lastKey` :43
- const `_lastTapMs` :44
- const `DOUBLE_MS` :45
- obj `_real` :47
- obj `_virtual` :48
- const `listeners` :50
- fn `emit` :51
- obj `KnobSelect` :53
    - .`get shift` :55
    - .`get ctrl` :56
    - .`setReal` :59
    - .`toggleVirtual` :66
    - .`virtualOn` :72
    - .`clearVirtual` :74
    - .`get requireDouble` :77
    - .`setRequireDouble` :78
    - .`armed` :120
    - .`has` :123
    - .`list` :124
    - .`get size` :125
    - .`clear` :126
    - .`onChange` :128

**km_strip.js**
- obj `KM_STRIP` :25
    - .`_header` :26
    - .`_knob` :88
    - .`_cell` :110

### js/debug/maps/ai-recipes/

**rc_battery.js**
- const `BATTERY` :3

**rc_check.js**
- const `CHECK` :3

**rc_core.js**
- const `CORE` :3

**rc_load.js**
- const `LOAD` :3

**rc_poco.js**
- const `POCO` :3

### js/debug/maps/ai-templates/

**tp_gui.js**
- const `TP_GUI` :20

**tp_input.js**
- const `TP_INPUT` :18

**tp_physics.js**
- const `TP_PHYSICS` :12

**tp_render.js**
- const `TP_RENDER` :27

**tp_system.js**
- const `TP_SYSTEM` :13

### js/debug/maps/

**ma_ai-recipes.js**
- const `RECIPES` :11
- const `RECIPE` :13
- const `CHIPS` :14

**ma_ai-templates.js**
- fn `stamp` :27
- const `TEMPLATES` :31
- const `TEMPLATE` :39
- fn `SECTIONS` :42
- fn `queueMinutes` :49

**ma_console-pages.js**
- obj `ConsolePages` :7
    - .`get index` :13
    - .`set index` :14
    - .`get count` :16
    - .`get page` :17
    - .`get pageId` :18
    - .`get pageName` :19
    - .`get pageNum` :20
    - .`section` :22
    - .`turn` :35
    - .`goto` :49
    - .`_announce` :61
    - .`get doNext` :65
    - .`set doNext` :66
    - .`get doPrev` :67
    - .`set doPrev` :68

**ma_graph-pages.js**
- const `GRAPH_EXTRA` :23
- const `GRAPH_PAGES` :24
- obj `GraphPages` :29
    - .`get index` :34
    - .`set index` :35
    - .`get count` :37
    - .`get page` :38
    - .`get pageId` :39
    - .`get pageName` :40
    - .`get pageNum` :41
    - .`pageOf` :43
    - .`shows` :48
    - .`countOn` :53
    - .`turn` :57
    - .`goto` :70
    - .`_announce` :82
    - .`get doNext` :86
    - .`set doNext` :87
    - .`get doPrev` :88
    - .`set doPrev` :89

**ma_panel-pages.js**
- const `PAGES` :4
- obj `PanelPages` :18
    - .`get index` :23
    - .`set index` :24
    - .`get count` :26
    - .`get page` :27
    - .`get pageId` :28
    - .`get pageName` :29
    - .`get pageNum` :30
    - .`pageOf` :32
    - .`shows` :37
    - .`countOn` :42
    - .`turn` :46
    - .`goto` :59
    - .`_announce` :71
    - .`get doNext` :75
    - .`set doNext` :76
    - .`get doPrev` :77
    - .`set doPrev` :78

### js/debug/measure/

**mx_bake.js**
- fn `_f` :10
- obj `CAP` :16
- fn `_cut` :18
- const `HEADLINE_DEFAULT` :27
- fn `headlineKey` :29
- fn `bakeTitle` :38
- fn `bakeSubtitle` :48
- fn `bakeDesc` :71
- fn `bakeStamp` :89
- fn `bakeVerdict` :101
- fn `bake` :129

**mx_board.js**
- const `ID` :7
- const `PAINT_MS` :14
- obj `Board` :16
    - .`mount` :20
    - .`show` :57
    - .`set` :66
    - .`clear` :87
    - .`unmount` :89

**mx_maps.js**
- const `MAP_KINDS` :11
- const `LOWER_WINS` :20
- fn `blankRecord` :23
- fn `shapeOf` :60
- fn `nonFinite` :75

**mx_pages.js**
- const `LS_INDEX` :10
- const `LS_PAGE` :11
- const `LS_CAP` :12
- const `PAGE_CAP_DEFAULT` :20
- const `CAP_MIN` :21
- const `CAP_MAX` :22
- const `CAP_STEP` :23
- fn `clampCap` :30
- fn `_readIndex` :41
- fn `_writeIndex` :45
- fn `_header` :54
- fn `_split` :71
- fn `_body` :91
- obj `Pages` :113
    - .`get cap` :120
    - .`setCap` :131
    - .`write` :142
    - .`index` :183
    - .`page` :185
    - .`all` :193
    - .`drop` :201
    - .`prune` :213
    - .`get stats` :220

**mx_run.js**
- const `SAMPLE_MS` :18
- fn `_acc` :25
- fn `_push` :26
- fn `_sd` :35
- fn `_sample` :41
- obj `Run` :69
    - .`get running` :72
    - .`arm` :79
    - .`_tick` :123
    - .`_paint` :139
    - .`close` :158
    - .`abort` :207
    - .`status` :216
- fn `_presenter` :234
- fn `_transport` :244
- fn `_panelHz` :252

### js/debug/panel-master/

**pm_hit.js**
- obj `HIT` :6
    - .`hitTest` :7
    - .`getBounds` :93

**pm_layout.js**
- obj `LAYOUT` :5
    - .`_mixerLayout` :8
    - .`_fluid` :38

**pm_metrics.js**
- const `SLIDER_W` :4
- const `SLIDER_PAD` :5
- const `THUMB_H` :6
- const `MINIMIZE_BTN_SIZE` :7
- const `KNOB_R` :10
- const `KNOB_PAD_RIGHT` :11
- const `ARC_START` :12
- const `ARC_END` :13
- fn `_knobAngle` :15
- fn `_fillColor` :20
- fn `_drawMixKnob` :27

**pm_render.js**
- obj `RENDER` :8
    - .`render` :10

### js/debug/panel/

**pn_build.js**
- const `BUILD` :7
- method `buildLines` :8

**pn_data.js**
- const `DATA` :7
- method `getData` :8
- method `_resolveValue` :13

**pn_flags.js**
- const `ALLOW_INLINE_NUDGE` :4

**pn_hit.js**
- const `HIT` :8
- method `hitTest` :9

**pn_layout.js**
- const `LAYOUT` :8
- method `computeLayout` :9

**pn_mixer.js**
- const `MIXER` :6
- method `_mixChannels` :8
- method `isMixer` :29
- method `captureRatioBaseline` :33
- method `applyRatioScale` :48
- method `clearRatioBaseline` :60

**pn_parse.js**
- const `PARSE` :7
- method `_parseLines` :8

**pn_pointer.js**
- const `POINTER` :5
- method `handlePointerDown` :6
- method `handlePointerMove` :122
- method `handlePointerUp` :188
- method `_updateSlider` :198

**pn_refresh.js**
- const `REFRESH` :3
- method `cycleRefreshRate` :4
- method `isDue` :11
- method `markRendered` :16
- method `shouldRender` :20

**pn_state.js**
- const `STATE` :3
- method `toggleSection` :4
- method `scroll` :12
- method `pin` :17
- method `unpin` :28
- method `togglePin` :34
- method `_onManualChange` :39
- method `toggleMinOrientation` :45
- method `toggleMinimize` :53

**pn_summary.js**
- const `SUMMARY` :5
- method `get summaryValue` :6
- method `get summaryLabel` :27
- method `get isManual` :32
- method `get manualLabel` :36
- method `get summaryExtra` :40
- method `_profilesFor` :48
- method `_getActiveProfileIdx` :54

### js/debug/panels/

**pa_panel-loader.js**
- fn `loadPanelConfigs` :6

### js/debug/piano/

**pi_core.js**
- const `BEAT_TOL` :21
- fn `beatMs` :57
- fn `beatsIn` :58
- fn `beatFit` :60
- fn `evenRates` :89
- fn `bucket` :101
- fn `topShares` :114

**pi_input.js**
- const `RING` :6
- obj `InputPiano` :43
    - .`delivered` :61
    - .`used` :80
    - .`down` :86
    - .`rates` :93
    - .`dropPct` :116
    - .`held` :132
    - .`beat` :149
    - .`reset` :160

**pi_physics.js**
- const `RING` :6
- obj `PhysicsPiano` :42
    - .`frame` :57
    - .`rates` :91
    - .`coastPct` :115
    - .`held` :126
    - .`reset` :135

**pi_texture.js**
- const `RING` :6
- obj `TexturePiano` :40
    - .`drew` :56
    - .`state` :72
    - .`interpPct` :91
    - .`tweenPct` :92
    - .`coastPct` :93
    - .`held` :108
    - .`reset` :117

### js/debug/profile/

**pr_prefs.js**
- const `PREFIXES` :4
- const `PREF_REGISTRY` :7
- fn `_match` :34
- fn `scanKeys` :37
- fn `auditKeys` :60
- fn `_sizeOf` :77
- fn `exportBundle` :80
- fn `importBundle` :96
- fn `keyReport` :111

**pr_store.js**
- const `KEY` :4
- const `TICK_MS` :5
- fn `_blank` :7
- fn `_read` :12
- fn `_write` :18
- const `_timer` :20
- obj `Profile` :22
    - .`get data` :24
    - .`setName` :26
    - .`begin` :34
    - .`get summary` :55
    - .`reset` :72

### js/debug/router/

**dr_arrange.js**
- obj `arrange` :5
    - .`arrangeTetris` :6
    - .`arrangeToggle` :67

**dr_data.js**
- obj `data` :22
    - .`_getDataForPanel` :23
    - .`updateData` :48
    - .`syncGraphPanels` :88
    - .`syncSelectionPanel` :114

**dr_dock.js**
- obj `dock` :5
    - .`shrinkToBar` :6
    - .`_dockShrunk` :13
    - .`maximizePanel` :38
    - .`collectInto` :68
    - .`closeAllDock` :100
    - .`_packMinimized` :104

**dr_draw.js**
- obj `draw` :16
    - .`drawAll` :17
    - .`_drawAllInner` :32
    - .`_drawKnobSurface` :170
    - .`_drawStatsSurface` :187
    - .`_drawUserStats` :243

**dr_faces.js**
- const `FACE_PANELS` :38
- const `FACE_CONSOLE` :39
- const `FACE_KNOBS` :40
- const `FACE_GUIEDIT` :41
- const `FACE_STATS` :42
- const `PAGES` :45
- const `FACES` :57
- fn `pageNumber` :60
- fn `faceOfPage` :66
- fn `pageOf` :71
- fn `isFace` :75
- fn `faceFromFlags` :82
- obj `faces` :89

**dr_layout.js**
- obj `layout` :8
    - .`snapshotLayout` :13
    - .`_applyLayout` :26
    - .`undoLayout` :40
    - .`redoLayout` :47
    - .`undo` :56
    - .`clampAllToViewport` :65
    - .`cycleRatio` :78
    - .`expandAll` :88
    - .`resetAll` :109
    - .`resetAllToProfile` :113
    - .`toggleGridSnap` :129
    - .`_rebuildAimsMap` :137

**dr_modes.js**
- obj `modes` :12
    - .`setMaster` :13
    - .`toggleAll` :19
    - .`setFace` :46
    - .`setFaceName` :60
    - .`gotoPage` :110
    - .`get pageNumber` :111
    - .`get pages` :112
    - .`setKnobsMode` :114
    - .`_hidePanels` :122
    - .`_restorePanels` :128
    - .`setConsoleMode` :139
    - .`setStatsMode` :142
    - .`setGuiEditMode` :145
    - .`_armReveal` :148
    - .`_applyPage` :167
    - .`onPageChange` :175
    - .`repaste` :185

**dr_selection.js**
- obj `selection` :6
    - .`_panelRect` :7
    - .`selectInRect` :18
    - .`selectionBand` :29
    - .`_selectionIcons` :35
    - .`selectionGrip` :52
    - .`selectedPanels` :58
    - .`selectionAction` :64
    - .`selectionBBox` :96

**dr_shell.js**
- obj `shell` :58
    - .`get _consoleMode` :78
    - .`set _consoleMode` :79
    - .`get _statsMode` :81
    - .`set _statsMode` :82
    - .`get _guiEditMode` :84
    - .`set _guiEditMode` :85
    - .`get _knobsMode` :87
    - .`init` :100

**dr_util.js**

### js/debug/selection-extras/

**se_draw.js**
- obj `DRAW` :10
    - .`_tickerText` :11
    - .`_zoomRange` :19
    - .`draw` :29
    - .`_drawButton` :122
    - .`_drawControls` :135

**se_layout.js**
- obj `LAYOUT` :5
    - .`layout` :7
    - .`hitTest` :42

**se_metrics.js**
- const `GAP` :3
- const `TICKER_H` :4
- const `EYE_SIZE` :5
- const `ZOOM_MIN` :6
- const `EDGE` :7
- const `INSET` :8
- const `CORNER_BTN` :9
- const `PAN_FRACTION_PER_SEC` :11
- const `ZOOM_UNITS_PER_SEC` :12
- obj `HELD_KEY` :14

**se_state.js**
- obj `STATE` :6
    - .`toggleEye` :12
    - .`fit` :14
    - .`resetView` :21
    - .`_clearRunning` :26
    - .`toggleDirection` :28
    - .`_selectionWorldRect` :40

**se_update.js**
- obj `UPDATE` :8
    - .`update` :10

### js/debug/stats-lab/

**sl_migrate.js**
- obj `MIGRATE` :7
    - .`migrateFixedStats` :9

**sl_read.js**
- obj `READ` :8
    - .`read` :11
    - .`readAll` :26
    - .`packs` :33
    - .`cycleChart` :40
    - .`series` :49
    - .`describe` :66

**sl_rows.js**
- const `_rows` :6
- obj `ROWS` :8
    - .`rows` :11
    - .`addRow` :13
    - .`updateRow` :32
    - .`removeRow` :50
    - .`moveRow` :60
    - .`clearRows` :70
- obj `PERSIST` :75
    - .`_save` :77
    - .`load` :81
    - .`seedExamples` :94

**sl_sources.js**
- obj `SOURCES` :6
    - .`probeSources` :9
    - .`engineSources` :13
    - .`groupSources` :17
    - .`sourceMenu` :23
    - .`registerEngineSource` :30

**sl_util.js**
- const `LS_KEY` :5
- const `_engine` :8
- const `RING` :11
- const `_hist` :12
- fn `_ring` :14
- fn `_pushHist` :19
- fn `_read` :28
- fn `_combine` :48

### js/debug/work-wheel/

**ww_card.js**
- obj `card` :6
    - .`_syncCard` :7
    - .`_buildCard` :27
    - .`_drawCard` :68

**ww_input.js**
- obj `input` :5
    - .`onDown` :6
    - .`onUp` :34
    - .`hostTap` :43

**ww_knobs.js**
- obj `knobs` :4
    - .`get period` :25
    - .`get driftF` :27
    - .`get driftDeg` :29
    - .`get verdict` :31
    - .`get modeName` :33
    - .`get lawName` :35
    - .`get offerName` :37
    - .`get doAdopt` :39
    - .`set doAdopt` :41
    - .`get doSync` :43
    - .`set doSync` :45

**ww_life.js**
- obj `life` :7
    - .`get buzzing` :8
    - .`_wantFw` :10
    - .`prepare` :19
    - .`_install` :59
    - .`claim` :69
    - .`release` :89
    - .`get hosted` :100
    - .`adopt` :102
    - .`_in` :122

**ww_measure.js**
- obj `measure` :5
    - .`_bakeFrame` :6
    - .`_measure` :52

**ww_render.js**
- obj `render` :5
    - .`render` :6
    - .`_renderHosted` :33
    - .`_renderAnchored` :62
    - .`_paintWheel` :94
    - .`_blit` :124
    - .`_anchor` :141
    - .`x` :147
    - .`y` :148

**ww_state.js**
- obj `state` :4

**ww_util.js**
- const `LS_PREFIX` :6
- const `BAKE_LADDER` :9
- const `LADDER` :12

### js/entities/

**en_asteroids.js**
- obj `AsteroidsModule` :7
    - .`tick` :8
    - .`spawnAsteroid` :59
    - .`rotSpeed` :73

**en_noon-titan.js**
- const `PARTS` :9
- const `_seenKeys` :11
- obj `_asm` :12
- const `NoonTitan` :21

### js/entities/noon-titan/

**nt_consts.js**
- const `ORBIT_MULT` :3
- const `ORBIT_WOBBLE` :4
- const `SPEED_HUNT` :5
- const `SPEED_RAGE` :6
- const `TITAN_R` :7
- const `MAX_SHOTS` :8
- const `SHOT_R` :9
- const `SHOT_SPEED` :10
- const `SHOT_LIFE_MS` :11
- const `FIRE_EVERY_MS` :12
- const `RAGE_EVERY_MS` :13
- const `FENCE_MULT` :14
- const `SHOUT_MS` :15
- const `HP_MAX` :16
- const `RAGE_AT` :17
- const `ARMOR_VREL` :20
- const `ENERGY_PER_HP` :21
- const `RESTITUTION` :22
- const `HIT_COOLDOWN_MS` :23
- const `MAX_IMPACTS` :24
- const `IMPACT_MS` :25
- const `SHOUTS_HURT` :27
- const `SHOUTS_DYING` :32
- const `SHOUTS_PROVOKED` :37
- const `SHOUTS_RAGE` :42
- fn `_pick` :48

**nt_hurt.js**
- obj `HURT` :6
    - .`provoke` :8
    - .`damage` :29
    - .`banish` :53

**nt_render.js**
- obj `RENDER` :6
    - .`render` :8
    - .`get debugInfo` :98

**nt_state.js**
- obj `STATE` :5
    - .`get shotCount` :24

**nt_tick.js**
- obj `TICK` :6
    - .`tick` :8
    - .`_tickSiege` :47
    - .`_nearestLivePlanet` :112
    - .`_fire` :125
    - .`vx` :135
    - .`vy` :136
    - .`_tickShots` :141

### js/heat/

**he_burning-system.js**
- obj `BurningSystem` :8
    - .`getBodyHeat` :10
    - .`updateBodyHeat` :15
    - .`getBurnColor` :26
    - .`shouldEmitMelt` :41
    - .`getEmissionRate` :45
    - .`getMeltTarget` :50
    - .`isBurntDead` :76
    - .`onBurnStart` :80
    - .`wakeNearbyBodies` :88
    - .`get counts` :114
    - .`get burningBodies` :124
    - .`get hotBodies` :125
    - .`get criticalBodies` :126

### js/heat/maps/dynamic/

**ma_burn-map.js**
- obj `BurnMap` :5
    - .`_r` :8
    - .`get cellSize` :22
    - .`get gridSize` :23
    - .`get grid` :24
    - .`clear` :26
    - .`set` :28
    - .`get` :35
    - .`queryHeat` :41
    - .`writeSource` :47
    - .`update` :65
    - .`drawOverlay` :94
    - .`debugDraw` :99

### js/input/debug/down/

**dn_blobs.js**
- fn `openResizeBlobs` :7
- method `onTap` :11
- method `toggle` :24
- method `onTap` :25
- method `onTap` :29

**dn_chrome.js**
- fn `chromeStage` :8

**dn_claim.js**
- fn `capture` :8
- fn `block` :13
- fn `consume` :18
- fn `claim` :24
- fn `claimHard` :30
- fn `syncAims` :37
- fn `beginPanelDrag` :41

**dn_controls.js**
- const `CONTROL_TYPES` :6
- const `TITLE_BAR_H` :7
- fn `controlsStage` :9
- fn `bodyStage` :16

**dn_extras.js**
- fn `extrasStage` :7

**dn_global.js**
- fn `workWheelStage` :10
- fn `globalMasterStage` :18

**dn_knobs.js**
- fn `dpr` :51
- fn `viewport` :60
- fn `toCanvas` :70
- const `HEADER_SLOP` :80
- fn `knobsStage` :82
- fn `knobsMove` :158
- fn `knobsUp` :202
- fn `knobsCancel` :222

**dn_marquee.js**
- fn `allowed` :11
- fn `marqueeClear` :20
- fn `marqueeStage` :27

**dn_master.js**
- const `GRIP` :8
- fn `resizeGripStage` :10
- fn `knobDown` :23
- fn `panelMasterStage` :53

**dn_selection.js**
- fn `inside` :8
- fn `selectionStage` :11

### js/input/debug/

**id_down.js**
- obj `down` :16
    - .`handleDown` :17
    - .`_marqueeClear` :57
    - .`_openResizeBlobs` :61

**id_move.js**
- obj `move` :14
    - .`handleMove` :15

**id_state.js**
- obj `state` :7
    - .`_toPanel` :12
    - .`x` :17
    - .`y` :18
    - .`init` :76
    - .`_activePanels` :89
    - .`_handleWheel` :95
    - .`_releaseAll` :108

**id_up.js**
- obj `up` :14
    - .`handleUp` :15

**id_util.js**
- const `MARQUEE_HOLD_MS` :22
- const `SWIPE_PX` :24
- const `MARQUEE_SLOP` :25

### js/input/droplist/

**dl_camera.js**
- method `probe` :16
- method `fn` :18
- method `probe` :27
- method `fn` :29
- method `probe` :43
- method `state` :45
- method `fn` :46
- method `packOff` :47
- method `state` :51
- method `dialed` :52
- method `dial` :53
- method `enter` :54
- method `state` :57
- method `dialed` :58
- method `dial` :59
- method `enter` :60
- method `state` :63
- method `dialed` :64
- method `dial` :65
- method `enter` :66
- method `state` :77
- method `dialed` :78
- method `dial` :79
- method `enter` :80
- method `probe` :84
- method `state` :87
- method `fn` :88
- method `packOff` :89

**dl_core.js**
- const `PAN_STEP` :3
- const `ZOOM_STEP` :4
- const `_entries` :6
- const `_section` :15
- obj `InDroplist` :17
    - .`section` :19
    - .`register` :21
    - .`fn` :34
    - .`get` :39
    - .`list` :40
    - .`bySection` :48
    - .`connected` :60
    - .`note` :68
    - .`cycleMode` :75
    - .`dialMode` :92
    - .`dialedMode` :104
    - .`dispatch` :110
    - .`vec` :125

**dl_debug.js**
- const `_dbgPending` :16
- fn `_dbgDial` :17
- fn `_pendingIs` :21
- fn `syncDebugDial` :23
- method `probe` :34
- method `state` :40
- method `fn` :41
- method `packOff` :46
- method `state` :56
- method `dialed` :57
- method `dial` :60
- method `enter` :61
- method `state` :64
- method `dialed` :65
- method `dial` :68
- method `enter` :69

**dl_keys.js**
- method `probe` :20
- method `face` :25
- method `fn` :28

**dl_painting.js**
- method `probe` :11
- method `state` :13
- method `fn` :14

**dl_render-path.js**
- fn `_rpNext` :10
- fn `_rpSay` :12
- method `probe` :24
- method `state` :27
- method `face` :28
- method `fn` :30
- method `hold` :32

**dl_stats.js**
- fn `_lastRow` :42
- fn `_allSources` :45
- fn `_stepSource` :52
- method `probe` :12
- method `fn` :15
- method `probe` :27
- method `state` :29
- method `fn` :30
- method `probe` :34
- method `label` :37
- method `fn` :38
- method `probe` :60
- method `fn` :62
- method `probe` :66
- method `label` :68
- method `fn` :69
- method `probe` :76
- method `label` :78
- method `fn` :79
- method `probe` :93
- method `label` :95
- method `fn` :96
- method `probe` :105
- method `label` :107
- method `fn` :108
- method `probe` :117
- method `label` :119
- method `fn` :120
- method `probe` :127
- method `fn` :129
- method `probe` :137
- method `fn` :139
- method `probe` :144
- method `fn` :146

**dl_system.js**
- fn `_toPianoPage` :24
- fn `_pianoTab` :45
- method `probe` :47
- method `state` :49
- method `fn` :50
- method `probe` :63
- method `state` :65
- method `fn` :66
- method `probe` :76
- method `state` :79
- method `fn` :80
- method `probe` :96
- method `state` :98
- method `fn` :99
- method `probe` :120
- method `state` :122
- method `fn` :123
- method `state` :128
- method `dialed` :129
- method `dial` :130
- method `enter` :131
- method `state` :134
- method `dialed` :135
- method `dial` :136
- method `enter` :137
- method `state` :140
- method `dialed` :141
- method `dial` :142
- method `enter` :143
- method `state` :146
- method `dialed` :147
- method `dial` :148
- method `enter` :149
- method `probe` :183
- method `probe` :210
- method `probe` :221
- method `probe` :228
- method `probe` :235
- method `state` :236
- method `fn` :237
- method `probe` :243
- method `face` :245
- method `hold` :246
- method `fn` :247
- method `probe` :252
- method `face` :254
- method `hold` :255
- method `fn` :256
- method `probe` :266
- method `state` :268
- method `fn` :269

### js/input/

**in_aims.js**
- const `_canvas` :10
- const `_InputState` :11
- const `_InUI` :12
- const `_InDebug` :13
- const `_enabled` :14
- obj `InAims` :17
    - .`get enabled` :19
    - .`get profile` :21
    - .`get mode` :22
    - .`cycleProfile` :23
    - .`toggleShowMap` :30
    - .`init` :35
    - .`enable` :42
    - .`disable` :48
    - .`syncDebugPanels` :53
    - .`onResize` :54
    - .`refresh` :56
    - .`debugDraw` :60

**in_buttons.js**
- obj `InButtons` :6
    - .`handleDown` :10
    - .`handleUp` :29
    - .`handleCancel` :44

**in_camera.js**
- obj `InCamera` :7
    - .`init` :10
    - .`handleDown` :37
    - .`handleMove` :49
    - .`handleUp` :58
    - .`handleWheel` :66

**in_config-menu.js**
- obj `InConfigMenu` :5
    - .`init` :6
    - .`handleDown` :10

**in_debug.js**
- const `PARTS` :10
- const `_seen` :12
- obj `_asm` :21
- const `InDebug` :23

**in_droplist.js**

**in_hotkey-map.js**
- const `LS_KEY` :5
- obj `DEFAULTS` :8
- obj `HotkeyMap` :22
    - .`load` :25
    - .`save` :32
    - .`reset` :36
    - .`list` :38
    - .`idFor` :44
    - .`keyFor` :45
    - .`bind` :47
    - .`unbind` :58
    - .`dispatch` :65

**in_input.js**

**in_key-health.js**
- obj `KeyHealth` :4
    - .`probe` :16
    - .`noteThrow` :18
    - .`clear` :28
    - .`_kb` :30
    - .`_br` :31
    - .`_hm` :32
    - .`claims` :34
    - .`state` :45
    - .`isProbed` :70
    - .`why` :80
    - .`colorOf` :112
    - .`tally` :114
    - .`audit` :127

**in_keyboard.js**
- const `TICK_MS` :11
- const `TAP_MS` :12
- const `MODIFIERS` :14
- const `held` :17
- const `bindings` :18
- const `_enabled` :20
- const `_tickTimer` :21
- const `_downRef` :22
- const `_upRef` :23
- fn `_norm` :26
- fn `_activeCombo` :28
- fn `_caseKey` :38
- fn `_call` :44
- fn `_tick` :50
- fn `_onDown` :71
- fn `_onUp` :89
- obj `InKeyboard` :111
    - .`bind` :113
    - .`list` :119
    - .`collisions` :125
    - .`unbind` :135
    - .`isHeld` :139
    - .`heldMs` :140
    - .`pressure` :141
    - .`get heldKeys` :143
    - .`get activeCombo` :144
    - .`get enabled` :145
    - .`enable` :147
    - .`disable` :158
- const `PAN_SPEED` :190
- const `PAN_SPEED_FAST` :191

**in_planet.js**
- const `BRUSH_SPACING` :10
- const `BRUSH_SLOP` :11
- fn `_ov` :12
- obj `InPlanet` :17
    - .`init` :24
    - .`handleDown` :30
    - .`handleMove` :46
    - .`handleUp` :73
    - .`_plantBrush` :90
    - .`_plantOne` :108
    - .`_spawnPlanet` :133

**in_selection-tool.js**
- const `SUN_TAP_SLOP` :7
- const `POINTER_SLOP` :8
- const `POLY_MIN_DIST` :9
- const `MODES` :11
- obj `MODE_ICON` :12
- obj `SelectionTool` :14
    - .`get sunIncluded` :26
    - .`get compressionAllowed` :29
    - .`get icon` :32
    - .`get active` :36
    - .`toggle` :40
    - .`cycleMode` :46
    - .`_clearCapture` :53
    - .`handleDown` :62
    - .`handleMove` :96
    - .`handleUp` :118
    - .`_pointerPick` :136
    - .`_pointInPolygon` :151
    - .`_boundsOf` :161
    - .`update` :171
    - .`_resolveLive` :183
    - .`render` :196

**in_ui.js**
- const `VIEW_ZOOM_MIN` :13
- const `VIEW_ZOOM_MAX` :14
- const `FIT_MARGIN` :15
- obj `InUI` :17
    - .`init` :19
    - .`_bindDOMEvents` :24
    - .`_spTrackPos` :88
    - .`_zmTrackPos` :97
    - .`_panelZoomMode` :108
    - .`_applyViewZoom` :112
    - .`_panelZoomBy` :130
    - .`_panelViewFit` :131
    - .`_panelZoomTrack` :159
    - .`_updateSpeedUI` :167
    - .`handleDown` :181
    - .`handleMove` :194
    - .`handleUp` :206
    - .`_handlePanPadMove` :217
    - .`_handlePanPadUp` :230
    - .`_handlePanPadMoveRaw` :243

**in_virtual-keyboard.js**
- fn `R` :4
- const `LETTERS` :6
- const `DIGITS` :7
- const `PUNCT` :11
- const `SPECIALS` :17
- const `MODS` :35
- const `KEYS` :43
- obj `PUNCT_ID` :54
- const `KEY_ROWS` :69
- const `KEY_ORDER` :78
- obj `VirtualKeyboard` :86
    - .`onCommit` :92
    - .`hotkeyFor` :98
    - .`ids` :106
    - .`def` :107
    - .`label` :109
    - .`isOn` :116
    - .`_upper` :123
    - .`ascii` :128
    - .`_mk` :135
    - .`_field` :147
    - .`press` :161
    - .`release` :184
    - .`_clearSticky` :195
    - .`_edit` :197
    - .`commit` :209
    - .`_intoField` :220

### js/input/input/

**ii_chain.js**
- fn `_aimShim` :13
- fn `_aimChainDown` :22
- fn `_aimChainMove` :30
- fn `_aimChainUp` :38
- fn `_syncFinalPointer` :48
- method `preventDefault` :16

**ii_module.js**
- const `AIMS_CHARGE_MS` :22
- const `_aimsChargeTimer` :24
- const `_gestureMode` :27
- const `_aimsCaptured` :28
- const `BULB_RADIUS` :31
- const `BULB_FLASH_MS` :32
- const `_bulbState` :35
- const `_bulbX` :36
- const `_bulbFlashUntil` :37
- fn `_bulbDist` :39
- fn `_showBulb` :43
- fn `_hideBulb` :48
- obj `InputModule` :52
    - .`init` :53
    - .`get aimsCaptured` :65
    - .`get aimsPhase` :67
    - .`get bulbState` :73
    - .`_bindGlobalEvents` :80
    - .`aimsTick` :232

**ii_state.js**
- obj `InputState` :3

### js/input/maps/static/aims/

**am_debug.js**
- obj `DEBUG` :7
    - .`debugDraw` :10
    - .`test` :63
    - .`get debugInfo` :70

**am_layers.js**
- obj `LAYERS` :3
    - .`blendLayers` :8

**am_map.js**
- const `_map` :6
- const `_mapW` :7
- const `_mapH` :8
- const `_dirty` :9
- const `_screenW` :11
- const `_screenH` :12
- obj `MAP` :14
    - .`updateBounds` :16
    - .`unregister` :23
    - .`rebuild` :31
    - .`flushIfDirty` :47
    - .`setActiveLayers` :51

**am_pointer.js**
- obj `POINTER` :5
    - .`bindPointer` :8

**am_register.js**
- obj `REGISTER` :5
    - .`register` :10
    - .`registerElement` :32
    - .`tap` :49
    - .`setEnabled` :62

**am_resolve.js**
- obj `RESOLVE` :6
    - .`_resolve` :9

**am_state.js**
- const `MAX_DEPTH` :8
- const `MAP_SCALE` :9
- const `AIM_RADIUS` :10
- const `AIM_OFFSET_X` :11
- const `AIM_OFFSET_Y` :12
- const `TAP_MS` :13
- const `HOLD_MS` :15
- const `_items` :19
- const `_layers` :20
- const `_idCounter` :22
- const `_idIndex` :23
- const `_idLookup` :24
- obj `_aim` :27
    - .`x` :28
    - .`y` :29
    - .`get ex` :38
    - .`get ey` :39
    - .`moveTo` :41
    - .`fire` :43
    - .`down` :47
    - .`up` :59
    - .`move` :69
- fn `_getOrCreateNumericId` :76
- fn `_ensureLayer` :84
- fn `_paintItem` :89

### js/input/maps/static/

**ma_aims-cast.js**
- fn `_satelliteCandidates` :7
- fn `_panelCandidates` :12
- fn `_distToRect` :33
- obj `AimsCast` :39
    - .`cast` :41
    - .`allCandidates` :56

**ma_aims-edge.js**
- const `EDGE_MARGIN_PCT` :4
- const `AUTOMATE_CLAMP_INSET` :5
- obj `_state` :7
- fn `_distToRelevantEdge` :13
- fn `_axisSignHard` :22
- fn `_axisTrouble` :29
- obj `AimsEdge` :38
    - .`get mode` :39
    - .`get automate` :40
    - .`cycleMode` :43
    - .`toggleAutomate` :49
    - .`computeSign` :54
    - .`clamp` :73

**ma_aims-profiles.js**
- obj `Trackpad` :7
    - .`onDown` :11
    - .`onMove` :12
    - .`onUp` :17
    - .`tick` :18
- const `PAN_ACCEL` :22
- obj `Joystick` :23
    - .`onDown` :30
    - .`onMove` :35
    - .`onUp` :41
    - .`tick` :45
- obj `Offset` :54
    - .`_place` :57
    - .`onDown` :64
    - .`onMove` :65
    - .`onUp` :66
    - .`tick` :67
- const `_profiles` :70
- const `_activeIdx` :71
- obj `AimsProfiles` :73
    - .`get active` :74
    - .`cycle` :76
    - .`get all` :81

**ma_aims.js**
- const `PARTS` :11
- const `_seenKeys` :16
- obj `_asm` :17
- const `Aims` :26

### js/

**main.js**
- fn `init` :22

### js/main/boot/

**bt_buttons.js**
- fn `bootButtons` :17

**bt_finish.js**
- fn `bootFinish` :31

**bt_reset.js**
- fn `resetGame` :12

**bt_world.js**
- fn `bootWorld` :30

### js/main/

**mn_aims-draw.js**
- fn `_drawAimCursor` :8
- fn `_drawAimsBulb` :52
- fn `_aimsStatusText` :122
- fn `_drawAimsStatus` :131

**mn_boot.js**
- const `WORLD_STEPS` :66
- const `BUTTON_STEPS` :67
- const `FINISH_STEPS` :68
- fn `init` :70

**mn_dom.js**
- const `canvas` :3
- const `ctx` :4
- const `fpsEl` :5
- const `fpsDetailEl` :6
- const `cursorEl` :7
- const `uiEl` :8
- const `slider` :9
- const `pcountEl` :10
- const `gravSlider` :11
- const `gravVal` :12
- const `RENDER_SCALE_LADDER` :13

**mn_frame-steps.js**
- fn `frameOpsLedger` :47
- fn `frameResetAll` :48
- fn `queopsTick` :49
- fn `queopsPostTick` :51
- fn `animopsTick` :53
- fn `frameGovernors` :54
- fn `physicsGravField` :76
- fn `cacheTopUp` :77
- fn `dormancyTick` :78
- fn `frameCamera` :79
- fn `frameInput` :83
- fn `frameSelection` :84
- fn `frameSelectionExtras` :85
- fn `frameSelectionSync` :86
- fn `debugUpdateData` :87
- fn `renderCycleMeter` :88
- fn `renderDrawAll` :89
- fn `renderCharge` :104
- fn `renderMapOverlays` :115
- fn `renderZoomEnhancer` :116
- fn `renderNoonTitan` :117
- fn `renderSelectionFocus` :118
- fn `debugPanels` :119
- fn `renderWorkWheel` :123
- fn `renderPianoPort` :129
- fn `renderFlowPort` :138
- fn `renderSatellites` :139
- fn `renderSelection` :140
- fn `renderAims` :141
- fn `renderDomPaint` :142
- fn `frameExportSample` :161

**mn_loop.js**
- fn `mainLoop` :31

**mn_state.js**
- obj `F` :5

**mn_step.js**
- const `_STEP_COST_EMA` :13
- const `_HARD_STEP_CAP` :14
- const `_COAST_MAX` :17
- fn `maxStepsThisFrame` :20
- fn `physicsTick` :26
- fn `runPreCalc` :40

**mn_veil.js**
- const `PCT_ID` :28
- obj `BootVeil` :30
    - .`get pct` :39
    - .`declare` :47
    - .`step` :56
    - .`done` :73
    - .`get totalMs` :78
    - .`report` :86
    - .`_now` :97
    - .`_paint` :105

**mn_viewport.js**
- fn `renderScale` :18
- fn `guiScale` :25
- fn `resize` :30
- const `_SETTLE_MS` :72
- fn `viewportSettled` :74
- fn `scheduleSettle` :91
- fn `syncRenderScale` :101

### js/paint/

**pt_painting-button.js**
- obj `PaintingButton` :6
    - .`init` :9
    - .`update` :18

**pt_painting-state.js**
- const `SPREAD_RADII` :4
- const `SPRAY_COUNT` :5
- obj `PaintingState` :7
    - .`toggle` :15
    - .`set` :20
    - .`isAllowed` :24
    - .`togglePauseWhilePainting` :28
    - .`isBlockingPhysics` :33
    - .`toggleSpray` :37
    - .`cycleSpread` :42
    - .`get sprayRadius` :48
    - .`get sprayCount` :49
    - .`get status` :52

### js/physics/maps/dynamic/gravity-field/

**gf_consts.js**
- const `SOFT` :3
- const `BASE_COLS` :4
- const `CELL_PX` :5
- const `_v3` :7
- const `_seen` :8
- fn `_mkFrame` :9

**gf_deposit.js**
- obj `DEPOSIT` :6
    - .`_deposit` :8
    - .`_buildSlice` :41

**gf_gather.js**
- obj `GATHER` :6
    - .`sampleInto` :9
    - .`get near` :31
    - .`get splitR2` :33
    - .`get frontR2` :38
    - .`gatherNear` :40
    - .`_subShare` :100
    - .`get scanRing` :116

**gf_overlay.js**
- obj `OVERLAY` :5
    - .`drawOverlay` :7

**gf_state.js**
- obj `STATE` :8
    - .`_r` :13
    - .`_cr` :24
    - .`get grid` :36
    - .`get enabled` :64
    - .`get active` :66
    - .`_sleep` :70

**gf_update.js**
- obj `UPDATE` :10
    - .`update` :12
    - .`_collUpkeep` :67
    - .`noteCollision` :82

### js/physics/maps/dynamic/

**ma_gravity-field.js**
- const `PARTS` :10
- const `_seenKeys` :15
- obj `_asm` :16
- const `GravityField` :25

### js/physics/maps/static/

**ma_sun-grav-map.js**
- const `ROWS_PER_TICK` :7
- obj `SunGravMap` :9
    - .`_r` :19
    - .`get enabled` :31
    - .`get nearR2` :32
    - .`get ready` :33
    - .`get coveragePct` :34
    - .`_buildRow` :39
    - .`update` :56
    - .`sampleInto` :87

### js/physics/

**ph_collisions.js**
- fn `_pairSoft` :11
- const `_grid` :21
- const `_cellPool` :22
- const `_cellPoolSize` :23
- const `_cPairsTested` :31
- fn `interBodyCollisions` :33
- fn `looseVsPlanets` :167

**ph_creation.js**
- fn `addFlash` :9
- fn `addNova` :21
- const `_idCounter` :35
- fn `nextId` :36
- fn `makeParticle` :38
- fn `makeSpring` :43
- fn `estimateParticleCount` :49
- fn `spawnRing` :123
- fn `splitDeadParticles` :161
- method `fn` :13
- method `fn` :25
- method `mergeDelay` :109
- method `fn` :142
- method `fn` :189
- method `fn` :214

**ph_tick.js**
- obj `_ffOut` :31
- fn `tickBodies` :34
- method `damping` :61

### js/physics/tick/

**pt_coast.js**
- fn `resolveCoastJumps` :9
- method `fn` :50

**pt_gravity.js**
- obj `_gfOut` :8
- obj `_sunOut` :9
- const `_ghostFarOn` :12
- const `_farNear` :13
- const `_farFx` :14
- const `_farFy` :15
- const `_gSunMap` :18
- const `_gNearChecks` :20
- fn `resetGravityPathMix` :22
- fn `gravityPathMix` :27
- fn `prepGhostFar` :34
- fn `applyGravity` :68

**pt_integrate.js**
- fn `updateCOM` :9
- fn `integrateBody` :31

**pt_loose.js**
- const `MAX_SURVIVORS` :13
- const `HARD_CAP_AT` :14
- fn `tickLoose` :17

**pt_phase.js**
- const `_ms` :7
- const `_on` :8
- const `_mark` :9
- fn `phaseOpen` :11
- fn `phaseOn` :19
- fn `lap` :21
- fn `skip` :28
- fn `phaseClose` :33

**pt_planes.js**
- fn `mergePlanes` :7

**pt_split.js**
- fn `splitChangedBodies` :9
- fn `compactDead` :45
- method `staleIf` :32
- method `fn` :36

**pt_springs.js**
- fn `solveSprings` :8

**pt_view.js**
- const `_svMap` :4
- const `_svStamp` :5
- fn `bumpStamp` :7
- fn `springView` :9

### js/rendering/debug-renderer/

**dg_data.js**
- obj `DATA` :11
    - .`_drawData` :12

**dg_master.js**
- obj `MASTER` :5
    - .`renderMasterSlider` :6

**dg_shell.js**
- obj `SHELL` :9
    - .`drawRoundedRect` :10
    - .`renderPanel` :26
    - .`_drawPinnedTitleLine` :147
    - .`_drawChrome` :178

**dg_util.js**
- fn `_fitStr` :3
- fn `makeCanvas` :14

### js/rendering/effects-module/

**em_bake.js**
- obj `BAKE` :7
    - .`bri` :46

**em_budget.js**
- obj `BUDGET` :6

**em_flash.js**
- obj `FLASH` :8

**em_stars.js**
- obj `STARS` :4

**em_state.js**
- obj `STATE` :5

### js/rendering/effects/

**ef_ash-overlay.js**
- const `DECAL_COUNT` :7
- const `SPRITE_SIZE` :8
- const `EMBER_COLORS` :11
- const `ASH_COLORS` :18
- obj `AshOverlay` :23
    - .`init` :28
    - .`ensureDecals` :52
    - .`angle` :57
    - .`phase` :60
    - .`_decalGeometry` :67
    - .`draw` :87

**ef_body-glow-bake.js**
- const `BURN_LEVELS` :7
- const `BURN_PX` :8
- const `AURA_PX` :9
- const `AURA_CACHE_MAX` :10
- const `FILL_PX` :13
- const `FILL_EXT` :14
- const `FILL_CACHE_MAX` :15
- const `_glowBytes` :20
- fn `_canvas` :21
- obj `BodyGlowBake` :30
    - .`_burnLevel` :41
    - .`_bakeBurn` :45
    - .`drawBurn` :63
    - .`_bakeAura` :80
    - .`drawAura` :98
    - .`_bakeFill` :116
    - .`drawFill` :134
    - .`get debugInfo` :159

**ef_burning-particles.js**
- obj `BurningParticles` :8
    - .`emit` :10
    - .`updateBurningPhysics` :58

**ef_heat-sparkles.js**
- obj `HeatSparkles` :7
    - .`init` :11
    - .`draw` :38

**ef_nova.js**
- obj `HOT_PAL` :11
- const `_idc` :12
- fn `_nid` :13
- fn `_mulberry` :16
- fn `_easeOut` :23
- obj `Nova` :25
    - .`get enabled` :37
    - .`get show` :38
    - .`spawn` :40
    - .`_debris` :65
    - .`tickLife` :85
    - .`_ensureAtlas` :103
    - .`_seedStreaks` :134
    - .`wob` :144
    - .`_queueBake` :150
    - .`fn` :157
    - .`_bakeFrame` :168
    - .`draw` :222

### js/rendering/

**re_accumulator.js**
- const `MIN_LAYER_ALPHA` :8
- const `FEEDBACK_FLOOR` :11
- fn `_make` :13
- obj `Accumulator` :19
    - .`_bufCount` :32
    - .`_decay` :36
    - .`init` :42
    - .`resize` :62
    - .`_bg` :75
    - .`get stageCtx` :82
    - .`get stageCanvas` :83
    - .`_cleanZoneSprite` :88
    - .`_bgRgbFor` :106
    - .`_paintRegion` :122
    - .`beginFrame` :186
    - .`flip` :235
    - .`clear` :265
    - .`setFade` :269
    - .`setClearCycle` :270
    - .`setTrailDepth` :272
    - .`setMode` :279
    - .`setDpr` :286
    - .`get dpr` :287
    - .`get _ringBytes` :289
    - .`get debugInfo` :295

**re_alpha-play.js**
- const `STEP` :20
- obj `AlphaPlay` :29
    - .`get raw` :30
    - .`get alpha` :35
    - .`get isOn` :39
    - .`get framesToFull` :45
    - .`get carried` :54
    - .`set` :56
    - .`get debugInfo` :60

**re_bodies.js**
- obj `BodiesModule` :14
    - .`drawBodies` :19
    - .`drawBody` :30

**re_cull.js**
- const `RADIUS_SPAN` :25
- const `SCREEN_MARGIN_PX` :37
- fn `bodyScreenBox` :42
- fn `boxHitsRect` :54
- obj `BodyCull` :59
    - .`reset` :64
    - .`shouldDraw` :70
    - .`get debugInfo` :85

**re_debug-renderer.js**
- const `PARTS` :17
- const `_seenKeys` :19
- obj `_asm` :20
- const `DebugRenderer` :29

**re_dot-atlas-renderer.js**
- const `DENSITY_RUNGS` :30
- fn `_snapDensity` :39
- obj `DotAtlasRenderer` :44
    - .`initBody` :47
    - .`draw` :58
    - .`clearAll` :101

**re_dot-atlas.js**
- const `HOLD_RATIO` :10
- const `HOLD_EAGER_BYTES` :13
- obj `DotAtlas` :15
    - .`get clampedPx512` :25
    - .`get spriteMB` :26
    - .`get reallocs` :27
    - .`get holds` :28
    - .`get holdPct` :29
    - .`initCache` :47
    - .`refresh` :58
    - .`draw` :127

**re_effects.js**
- const `PARTS` :10
- const `_seenKeys` :12
- obj `_asm` :13
- const `EffectsModule` :22

**re_noise-mask.js**
- const `FRAMES` :75
- const `GRIDS` :76
- obj `NoiseMask` :78
    - .`get isOn` :89
    - .`load` :96
    - .`off` :121
    - .`_buildRuns` :128
    - .`rects` :158
    - .`_ageOfRun` :175
    - .`get headTurn` :191
    - .`advance` :201
- obj `RegionSource` :224
    - .`pick` :228
    - .`sync` :235
- const `_pending` :260
- fn `noiseMaskTick` :261

**re_partial.js**
- const `MAX_REGIONS` :28
- fn `regionGrid` :34
- obj `ORDERS` :52
- const `ORDER_NAMES` :53
- const `MAX_FILL` :66
- obj `Partial` :68
    - .`_ensure` :83
    - .`get regions` :94
    - .`get isOn` :99
    - .`get index` :100
    - .`get cycles` :101
    - .`get beat` :102
    - .`get fillMax` :104
    - .`get fill` :109
    - .`get beatsPerPicture` :118
    - .`get order` :123
    - .`indices` :137
    - .`rects` :161
    - .`ageOf` :171
    - .`get headTurn` :183
    - .`rect` :195
    - .`advance` :209
    - .`reset` :228
    - .`get debugInfo` :230

**re_particle-management.js**
- fn `batchArcs` :7
- fn `renderParticles` :18

**re_particles.js**
- obj `ParticlesModule` :8
    - .`drawLoose` :9

**re_pixel-verse.js**
- fn `makeLut` :4
- class `PixelVerse` :10
    - .`constructor` :12
    - .`_resetDirty` :22
    - .`get isDirty` :23
    - .`markDirty` :25
    - .`markAllDirty` :35
    - .`clear` :37
    - .`clearRect` :42
    - .`stamp` :52
    - .`blend` :68
    - .`move` :98
    - .`applyLut` :111
    - .`present` :123
    - .`bench` :131

**re_renderer.js**
- fn `DrawAll` :22

**re_sun-atlas.js**
- const `MO` :15
- obj `FAMILIES` :18
- fn `_budgetKB` :29
- fn `maxDestPx` :32
- fn `_devMult` :33
- fn `_canvas` :35
- fn `_framesFor` :46
- obj `SunAtlas` :67
    - .`_keyOf` :84
    - .`_bakeColour` :91
    - .`ensureFromKnobs` :93
    - .`_bake` :125
    - .`get debugInfo` :178
    - .`clear` :199

**re_sun-bake.js**
- const `PI2` :7
- fn `_bakePx` :10
- const `SPAN_MULT` :17
- fn `_canvas` :19
- obj `SunBake` :26
    - .`_keyOf` :34
    - .`ensure` :40
    - .`_bake` :49
    - .`drawHalos` :88
    - .`drawAmbient` :95
    - .`get debugInfo` :105

**re_sun.js**
- const `_sunCache` :15
- const `_sunCacheRadius` :16
- const `_sunCacheColorKey` :17
- const `_sunCacheTime` :18
- const `_sunCacheCanvas` :19
- obj `SunModule` :21
    - .`getSolarColors` :22
    - .`_getSunCache` :38
    - .`_sunCounts` :107
    - .`drawSun` :114
    - .`drawSolarTentacles` :190
    - .`drawSolarRays` :239

**re_tween-renderer.js**
- obj `TweenRenderer` :3
    - .`lerp` :4
    - .`_buildMaps` :9
    - .`_safeLerp` :23
    - .`applyTween` :28
    - .`revertTween` :138

### js/rendering/sun/

**su_blit.js**
- obj `BLIT` :7
    - .`blit` :8

**su_knobs.js**
- const `MO` :6
- fn `_k` :7
- obj `SunKnobs` :8
    - .`get bake` :10
    - .`get glow` :11
    - .`get ambient` :12
    - .`get halos` :13
    - .`get flares` :14
    - .`get godRays` :15
    - .`get rays` :16
    - .`get tentacles` :17
    - .`get pulse` :18
    - .`get atlas` :19

**su_ring-frames.js**
- obj `RING_FRAMES` :4
    - .`_draw_flares` :6
    - .`_draw_godRays` :27
    - .`_draw_rays` :43

**su_tentacle-loop.js**
- const `TENT_LOOP_TICKS` :7
- const `LIFE0` :10
- const `DECAY_MIN` :11
- const `DECAY_MAX` :12
- fn `_rng` :15
- fn `buildTentaclePopulation` :26
- fn `tentacleSpan` :51
- fn `drawTentacleFrame` :56
- method `birth` :43

### js/tuning/

**tu_tuning-layer.js**
- obj `TuningLayer` :7
    - .`suspend` :11
    - .`resume` :16
    - .`add` :22
    - .`remove` :29
    - .`drawAll` :34
    - .`get count` :57

### js/ui/

**light_tuning_layer.js**
- const `TILE_W` :39
- const `TILE_H` :40
- const `GAP` :41
- const `MARGIN` :42
- const `_visible` :44
- const `_drag` :45
- fn `tileAt` :52
- fn `clampToSpec` :64
- obj `LightTuningLayer` :73
    - .`get visible` :74
    - .`toggle` :75
    - .`setVisible` :76
    - .`get active` :79
    - .`draw` :81
    - .`hit` :123
    - .`dragStart` :138
    - .`dragMove` :145
    - .`dragEnd` :155
    - .`get dragging` :157

### js/ui/maps/gui-editor/

**ge_band.js**
- obj `BAND_DEFAULT` :20
- fn `guiBand` :32

**ge_debugpos.js**
- obj `debugpos` :5
    - .`_loadDebugPos` :8
    - .`_syncDebug` :15

**ge_drop.js**
- const `LS_OPEN` :10
- obj `drop` :12
    - .`_loadOpen` :25
    - .`_saveOpen` :36
    - .`_secOpen` :40
    - .`_toggleSec` :42
    - .`_sectionHead` :52
    - .`_allRow` :69
    - .`_openDrop` :87
    - .`_closeDrop` :283

**ge_fit.js**
- obj `fit` :5
    - .`_fits` :6
    - .`_move` :18
    - .`_resize` :30
    - .`_sealSizing` :40
    - .`_anySizeFits` :44
    - .`_cycleSize` :50
    - .`_dimHasAlternative` :61
    - .`_cycleRate` :72
    - .`_cycleDim` :83
    - .`_fitsOn` :96

**ge_grid.js**
- obj `grid` :7
    - .`onViewportChange` :8
    - .`_measure` :27
    - .`_migrateCols` :53
    - .`_leftPad` :77
    - .`_topPad` :84
    - .`_cellPx` :86
    - .`_cellAt` :91
    - .`clusterRole` :99

**ge_io.js**
- obj `io` :6
    - .`_export` :7
    - .`w` :18
    - .`h` :19
    - .`_import` :34
    - .`_split` :76

**ge_knobtick.js**
- obj `knobtick` :8
    - .`_startKnobTick` :13
    - .`_stopKnobTick` :58
    - .`_knobTap` :62

**ge_layout.js**
- obj `layout` :7
    - .`_placeFirstFree` :8
    - .`_pageLayout` :24
    - .`layoutFor` :28
    - .`_defaultLayout` :55
    - .`approve` :126
    - .`revert` :133
    - .`defaultsPage` :140
    - .`_placeKeyboard` :152
    - .`_cleanInto` :193
    - .`cleanPage` :200
    - .`cleanAll` :211
    - .`defaultsAll` :221
    - .`_familyCount` :231
    - .`_ensurePermanent` :235

**ge_pin.js**
- obj `pin` :5
    - .`_isPinned` :6
    - .`_pinToAll` :18
    - .`_unpinFromAll` :35

**ge_render.js**
- obj `render` :7
    - .`_render` :8
    - .`_baseCellStyle` :49
    - .`_makeEmptyCell` :56

**ge_sats.js**
- obj `sats` :9
    - .`_openSats` :14
    - .`_closeSats` :166
    - .`_showSatManual` :175
    - .`_closeSatManual` :193

**ge_shell.js**
- obj `shell` :10
    - .`_wh` :27
    - .`rateOf` :29
    - .`init` :31
    - .`save` :98
    - .`revert` :99
    - .`cleanPage` :100
    - .`cleanAll` :101
    - .`defaultsPage` :102
    - .`defaultsAll` :103
    - .`exportLayouts` :104
    - .`importLayouts` :105
    - .`dayNight` :106
    - .`setOpen` :135
    - .`gotoPage` :153
    - .`_flip` :162
    - .`_load` :170
    - .`_save` :172
    - .`get debugInfo` :174
    - .`switchMs` :186

**ge_util.js**
- const `LS_KEY` :13
- fn `_orientOf` :16
- fn `K_LAYOUTS` :17
- fn `K_DEBUGPOS` :18
- fn `K_COLS` :19
- const `MIGRATED_KEY` :20
- fn `_migrateToOrientedBooks` :23
- const `LONG_MS` :38
- const `SIZES` :39
- const `VIEW_MS_DEFAULT` :41
- const `VIEW_MS_MIN` :42
- const `VIEW_RATES` :43
- fn `_permanentIds` :45
- fn `_cellKey` :55

**ge_widgets.js**
- obj `widgets` :11
    - .`_makePortWidget` :12
    - .`_makeWidget` :41
    - .`_makeViewWidget` :90
    - .`_makeWheelWidget` :105
    - .`fillView` :127
    - .`_makeKnobWidget` :155
    - .`_wireWidget` :189

### js/ui/maps/gui-materializer/

**gm_paint.js**
- obj `paint` :7
    - .`_syncStates` :8
    - .`_syncStatesInner` :18
    - .`_paintButton` :40

**gm_shell.js**
- obj `shell` :11
    - .`init` :20
    - .`setLive` :39
    - .`relayout` :48
    - .`failsafe` :54
    - .`_applyBaseVisibility` :62
    - .`_resolveContext` :81
    - .`_resolvePage` :105
    - .`get debugInfo` :113

**gm_tick.js**
- const `FADE_MS` :15
- const `REMOVE_MS` :16
- obj `tick` :18
    - .`_tick` :19
    - .`_render` :63
    - .`_frame` :133
    - .`_frameAudit` :150
    - .`_viewTick` :169

**gm_util.js**
- const `LIVE_KEY` :17
- obj `BASE_TWIN` :19
- const `STAND_DOWN` :28

**gm_widgets.js**
- obj `widgets` :14
    - .`_buttonWidget` :15
    - .`_keyWidget` :84
    - .`_knobWidget` :129
    - .`_viewWidget` :199
    - .`_wheelWidget` :216
    - .`_pianoWidget` :249
    - .`_flowWidget` :271
    - .`_portWidget` :287

### js/ui/maps/gui-mode/

**gm_descriptions.js**
- obj `DESCRIPTIONS` :3

**gm_groups.js**
- const `RIGHT_COLUMN` :3
- const `BENCH_CLUSTER` :4
- const `CORE_KEEP` :5

**gm_keyframes.js**
- const `KEYFRAMES_CSS` :3

**gm_map.js**
- obj `MAP` :13
    - .`init` :23
    - .`markReady` :36
    - .`signal` :38
    - .`flash` :39
    - .`resolve` :45
    - .`tick` :69
    - .`apply` :74
    - .`_snapshot` :121
    - .`_makeInfoButton` :132
    - .`_wireInfoButton` :158
    - .`_syncInfoBtn` :167
    - .`_makeInfoPanel` :174
    - .`_descFor` :191
    - .`_infoIntercept` :196
    - .`_showInfo` :214
    - .`_hideInfo` :231
    - .`get debugInfo` :233

**gm_modes.js**
- obj `MODES` :6

### js/ui/maps/

**ma_gui-materializer.js**
- const `PARTS` :10
- const `_seen` :12
- obj `_asm` :21
- const `GuiMaterializer` :23

**ma_gui-menubar.js**
- const `PARTS` :11
- const `_seen` :16
- obj `_asm` :17
- const `GuiMenubar` :26

**ma_html-gui-editor.js**
- const `PARTS` :18
- const `_seen` :20
- obj `_asm` :29
- const `GuiEditor` :31

**ma_html-gui-mode.js**
- const `GuiModeMap` :6

**ma_knob-list.js**
- const `BASE` :6
- const `_catalog` :8
- const `_stats` :9
- const `_govs` :10
- const `_loaded` :11
- const `_loading` :12
- obj `KnobList` :14
    - .`get loaded` :15
    - .`list` :17
    - .`get` :19
    - .`stats` :22
    - .`getStat` :23
    - .`readStat` :25
    - .`load` :40
    - .`governor` :100
    - .`isManual` :111
    - .`value` :113
    - .`valueLabel` :115
    - .`get debugInfo` :124

**ma_page-contexts.js**
- const `CONTEXTS` :14
- const `CONTEXT_IDS` :32
- fn `contextOf` :33
- const `ROLE_DEFAULT` :36
- const `ROLE_MODE` :37
- const `ROLE_FREE` :38
- const `BUILT_IN` :53
- const `LS_PAGES` :90
- const `_added` :92
- fn `_loadAdded` :94
- fn `_saveAdded` :122
- const `PAGES` :137
- fn `_rebuild` :139
- fn `pages` :153
- fn `pageById` :157
- const `ARCHIVED_PAGES` :193
- fn `pageFor` :205
- fn `pageIdFor` :214
- fn `defaultOf` :216
- fn `isRemovable` :223
- fn `whyNotRemovable` :228
- fn `_slug` :235
- fn `_freeId` :237
- fn `_extraId` :244
- fn `addPage` :254
- fn `removePage` :274
- const `_openFree` :291
- obj `FreePages` :293
    - .`get open` :294
    - .`isOpen` :295
    - .`set` :296
    - .`toggle` :302
    - .`closeAll` :303
    - .`get active` :307
- obj `PageContexts` :310
    - .`get contexts` :311
    - .`get pages` :312
    - .`get debugInfo` :316

**ma_panel-port.js**
- const `PAD` :8
- const `SCALE_MIN` :9
- const `SCALE_MAX` :10
- const `GROUP_GAP` :11
- obj `PanelPort` :13
    - .`claim` :32
    - .`release` :47
    - .`get hosted` :52
    - .`_router` :54
    - .`_resolve` :56
    - .`_markHeld` :64
    - .`setMembers` :72
    - .`setMode` :77
    - .`setArrange` :78
    - .`setScale` :79
    - .`_sizeOf` :81
    - .`_box` :90
    - .`_arrangeGrid` :103
    - .`render` :121
    - .`_renderInner` :126
    - .`toPanelSpace` :162
    - .`x` :167
    - .`y` :168
    - .`pick` :172
    - .`pointerDown` :183
    - .`pointerMove` :190
    - .`pointerUp` :196

### js/ui/maps/menubar/

**mb_bind.js**
- obj `BIND` :3
    - .`_openBind` :5
    - .`_say` :110

**mb_fill.js**
- obj `FILL` :3
    - .`_fill` :5

**mb_hotkeys.js**
- obj `HOTKEYS` :3
    - .`_fillHotkeys` :5

**mb_metrics.js**
- const `BAND` :3
- const `TAB_H` :4

**mb_model.js**
- obj `MODEL` :3
    - .`_model` :5

**mb_mount.js**
- obj `MOUNT` :5
    - .`mount` :7
    - .`_injectCss` :43
    - .`_toggle` :218
    - .`close` :234
    - .`get isOpen` :240
    - .`_paintTabs` :242

**mb_state.js**
- obj `STATE` :5
    - .`bandHeight` :10

### js/ui/

**ui_bake.js**
- const `_store` :8
- obj `Bake` :10
    - .`layer` :15
    - .`drop` :44
    - .`report` :47
    - .`resetCounters` :59

**ui_canvas-satellites.js**
- const `HOLD_MS` :14
- fn `_cssVars` :17
- fn `_anchors` :25
- const `_OBSTACLE_IDS` :35
- fn `_obstacles` :38
- const `_layoutKey` :50
- const `_layout` :51
- fn `_resolveLayout` :52
- const `_sats` :73
- const `_downSat` :124
- fn `_visibleSats` :126
- fn `_hitTest` :143
- obj `CanvasSatellites` :154
    - .`getRect` :156
    - .`familyBottom` :163
    - .`candidates` :174
    - .`fireTap` :183
    - .`handleDown` :193
    - .`handleMove` :223
    - .`handleUp` :233
    - .`render` :246
- method `isActive` :75
- method `onTap` :76
- method `isActive` :78
- method `onTap` :79
- method `onHold` :80
- method `isActive` :82
- method `onTap` :83
- method `isActive` :85
- method `onTap` :86
- method `isActive` :88
- method `onTap` :89
- method `isActive` :91
- method `onTap` :92
- method `isActive` :95
- method `onTap` :96
- method `isActive` :98
- method `onTap` :99
- method `isActive` :101
- method `onTap` :102
- method `isActive` :104
- method `isOn` :105
- method `onTap` :106
- method `onHold` :107
- method `isActive` :110
- method `isOn` :111
- method `onTap` :112
- method `isActive` :114
- method `isOn` :115
- method `onTap` :116
- method `onHold` :117
- method `isActive` :119
- method `onTap` :120

**ui_config-menu.js**
- obj `ConfigMenuModule` :5
    - .`init` :7
    - .`toggle` :95
    - .`save` :106
    - .`saveSettings` :111
    - .`loadSettings` :117
    - .`updateMetrics` :127

**ui_overlays.js**
- obj `OverlaysModule` :13
    - .`updateFPS` :18
    - .`drawFPS` :30
    - .`updateCount` :35
    - .`spawnPlanet` :41
    - .`drawCharge` :73
    - .`getOrbitalSpeed` :98
    - .`getOrbitalPeriod` :102
    - .`getSpawnVelocity` :107
    - .`computeChargeRadius` :113
    - .`drawOrbitPreview` :120

**ui_selection-focus.js**
- const `MASK_SCALE` :8
- const `BLUR_SCALE` :9
- const `HOLE_MUL` :10
- const `HOLE_MIN` :11
- const `HOLE_CORE` :12
- fn `_clamp` :14
- obj `SelectionFocus` :16
    - .`init` :21
    - .`get mode` :30
    - .`render` :34
    - .`get debugInfo` :130

**ui_session-clock.js**
- const `KEY` :3
- const `OFF` :4
- const `HOUR_MS` :5
- const `BREAK_GAP` :6
- const `SNOOZE_MS` :7
- const `BEAT_MS` :8
- fn `now` :10
- fn `load` :11
- fn `save` :12
- obj `SessionClock` :14
    - .`init` :19
    - .`get minutes` :43
    - .`_beat` :45
    - .`reset` :58
    - .`_show` :60

**ui_sun-spread.js**
- obj `SunSpread` :4
    - .`slotAngle` :9
    - .`place` :15

**ui_update-feed.js**
- obj `LEVELS` :7
- const `D_STACK_MAX` :15
- const `D_FONT_PX` :16
- const `D_SLIDE_MS` :17
- const `D_HOLD_MS` :18
- const `D_FADE_MS` :19
- const `LINE_RATIO` :20
- const `MAX_W` :21
- obj `K` :23
    - .`get stackMax` :24
    - .`get fontPx` :25
    - .`get slideMs` :26
    - .`get holdMs` :27
    - .`get fadeMs` :28
- fn `_oneLine` :31
- obj `UpdateFeed` :41
    - .`get lineH` :48
    - .`get rows` :50
    - .`_consoleMode` :56
    - .`_topPx` :61
    - .`_ensure` :71
    - .`_restyle` :80
    - .`_place` :89
    - .`_retire` :99
    - .`push` :113
    - .`system` :115
    - .`user` :116
    - .`error` :117
    - .`warn` :118
    - .`_push` :120
    - .`get count` :157
    - .`history` :159
    - .`levelColor` :160
    - .`clear` :162
    - .`get debugInfo` :166

**ui_update-pop.js**
- const `GREY_FILL` :4
- const `GREY_STROKE` :5
- const `GREY_GLOW` :6
- const `TEXT_CSS` :7
- const `HOLD_MS` :10
- const `HOLD_PER_CHAR` :11
- const `HOLD_MAX` :12
- const `STAGGER_MS` :13
- const `PAD` :14
- const `K` :17
- const `MESH_POINTS` :18
- class `BlobCard` :21
    - .`constructor` :22
    - .`mount` :81
    - .`collapse` :104
    - .`step` :117
    - .`_draw` :145
- fn `_roundedRectPoints` :175
- obj `UpdatePop` :202
    - .`pop` :210
    - .`ask` :215
    - .`choose` :222
    - .`_ensureHost` :230
    - .`_spawn` :242
    - .`_run` :249
    - .`_next` :264
    - .`onChoose` :282
    - .`onCardTap` :298
- fn `_oneLine` :328

**ui_warmup-flow.js**
- obj `WarmupFlow` :14
    - .`start` :17
    - .`_cleanSlate` :52

**ui_webview-warn.js**
- const `SEEN` :5
- obj `WebViewWarn` :7
    - .`init` :8

**ui_zoom-enhancer.js**
- const `BOX_SIZE` :7
- const `BOX_OFFSET_X` :8
- const `BOX_OFFSET_Y` :9
- const `ZOOM_FACTOR` :10
- const `SOURCE_SIZE` :11
- obj `ZoomEnhancer` :13
    - .`init` :19
    - .`toggle` :39
    - .`render` :45

### js/ui/virtual/

**vs_constants.js**
- const `PRESETS` :14
- const `ASPECT_EPS` :32
- const `SEAM_PX_VISIBLE` :38
- const `VS_HZ` :39
- const `SECTIONS` :44

**vs_dynamics.js**
- const `dyn` :25

**vs_model.js**
- fn `presetById` :19
- fn `sameAspect` :21
- fn `plan` :36
- fn `stripePlan` :93
- fn `sliceAxis` :147
- fn `verify` :176
- obj `VirtualScreen` :193
- method `dx` :51
- method `dy` :52
- method `sx` :64
- method `seams` :118
- method `caveat` :132

**vs_port.js**
- fn `sectionById` :26
- const `_hosts` :28
- const `_cfg` :29
- const `_lastAt` :34
- const `_src` :35
- obj `VirtualPort` :37
    - .`setSource` :44
    - .`get source` :45
    - .`config` :47
    - .`get configs` :54
    - .`claim` :56
    - .`release` :72
    - .`get hosted` :73
    - .`render` :75
    - .`_paint` :89
    - .`get debugInfo` :153

## 4. HTML element ids (index.html)

- `#aims-btn` :103
- `#auto-btn` :53
- `#auto-btn` :57
- `#bench-btn` :69
- `#bench-info` :71
- `#bench-live` :146
- `#c` :29
- `#cfg-bloom` :190
- `#cfg-collr` :177
- `#cfg-collr-val` :177
- `#cfg-content-about` :224
- `#cfg-content-display` :182
- `#cfg-content-hotkeys` :212
- `#cfg-content-multiplayer` :244
- `#cfg-content-performance` :202
- `#cfg-content-physics` :172
- `#cfg-content-sound` :195
- `#cfg-corona` :188
- `#cfg-damp` :175
- `#cfg-damp-val` :175
- `#cfg-daynight` :186
- `#cfg-fps-cap` :184
- `#cfg-fps-cap-val` :184
- `#cfg-glow` :192
- `#cfg-grav` :173
- `#cfg-grav-val` :173
- `#cfg-orbits` :189
- `#cfg-pr` :178
- `#cfg-pr-val` :178
- `#cfg-res` :183
- `#cfg-res-val` :183
- `#cfg-reset-btn` :179
- `#cfg-sfx-ambient` :200
- `#cfg-sfx-coll` :199
- `#cfg-skip` :185
- `#cfg-skip-val` :185
- `#cfg-spring` :174
- `#cfg-spring-val` :174
- `#cfg-stars` :187
- `#cfg-substeps` :176
- `#cfg-substeps-val` :176
- `#cfg-trail-fade` :191
- `#cfg-ui-alpha` :193
- `#cfg-vol-master` :196
- `#cfg-vol-music` :198
- `#cfg-vol-sfx` :197
- `#clear-btn` :151
- `#config-btn` :152
- `#config-menu` :161
- `#cursor` :30
- `#debug-btn` :112
- `#fpsCounter` :43
- `#fpsDetail` :46
- `#gg-grid` :94
- `#gg-loading-veil` :17
- `#gg-veil-build` :25
- `#gg-veil-film` :18
- `#gg-veil-pct` :26
- `#gg-veil-scrim` :22
- `#grav-slider` :156
- `#grav-val` :157
- `#hint` :31
- `#info-btn` :107
- `#painting-btn` :105
- `#pan-pad` :95
- `#pcount` :153
- `#selection-btn` :101
- `#size-slider` :150
- `#sp-fast` :35
- `#sp-fill` :36
- `#sp-label` :38
- `#sp-pause` :39
- `#sp-slow` :37
- `#sp-thumb` :36
- `#sp-track` :36
- `#speed-bar` :34
- `#sys-batt` :208
- `#sys-browser` :205
- `#sys-cores` :206
- `#sys-mem` :207
- `#sys-os` :204
- `#sys-volt` :209
- `#system-metrics` :203
- `#ui` :148
- `#weird-bar` :62
- `#zm-fill` :76
- `#zm-fit` :79
- `#zm-in` :75
- `#zm-label` :78
- `#zm-out` :77
- `#zm-thumb` :76
- `#zm-track` :76
- `#zoom-bar` :74

## 5. Panel JSON (id · page · title · file)

- `aim` · page:input · AIM CURSOR → js/debug/panels/pa_aim.json
- `animops` · page:cycles · ANIM OPS → js/debug/panels/pa_animops.json
- `burnmap` · page:physics · BURN MAP → js/debug/panels/pa_burnmap.json
- `cycle` · page:cycles · CYCLE → js/debug/panels/pa_cycle.json
- `drawCalls` · page:rendering · DRAW CALLS → js/debug/panels/pa_drawcalls.json
- `export` · page:config · EXPORT CONFIG → js/debug/panels/pa_export.json
- `fields` · page:physics · FIELDS → js/debug/panels/pa_fields.json
- `fps` · page:rendering · FPS → js/debug/panels/pa_fps.json
- `governor` · page:config · GOVERNOR → js/debug/panels/pa_governor.json
- `graphbake` · page:user · GRAPH BAKE & PROBE → js/debug/panels/pa_graphbake.json
- `gravityGrid` · page:physics · GRAVITY GRID → js/debug/panels/pa_gravitygrid.json
- `guiGov` · page:cycles · GUI GOV → js/debug/panels/pa_guigov.json
- `input` · page:input · INPUT → js/debug/panels/pa_input.json
- `maps` · page:maps · MAPS → js/debug/panels/pa_maps.json
- `memory` · page:updates · MEMORY → js/debug/panels/pa_memory.json
- `msProbe` · page:updates · MS PROBE → js/debug/panels/pa_msprobe.json
- `nova` · page:rendering · NOVA EXPLOSIONS → js/debug/panels/pa_nova.json
- `panelGrid` · page:panels · PANEL GRID → js/debug/panels/pa_panelgrid.json
- `panelSettings` · page:panels · PANEL SETTINGS → js/debug/panels/pa_panelsettings.json
- `paster` · page:updates · PASTER → js/debug/panels/pa_paster.json
- `physics` · page:physics · PHYSICS → js/debug/panels/pa_physics.json
- `planetBrush` · page:config · PLANET BRUSH → js/debug/panels/pa_planetbrush.json
- `pulse` · page:rendering · RENDER PULSE → js/debug/panels/pa_pulse.json
- `queops` · page:cycles · QUEUE OPS → js/debug/panels/pa_queops.json
- `screenRes` · page:rendering · RESOLUTIONS → js/debug/panels/pa_screenres.json
- `selection` · page:input · SELECTION → js/debug/panels/pa_selection.json
- `starfield` · page:rendering · STARFIELD → js/debug/panels/pa_starfield.json
- `stateCache` · page:updates · CACHE → js/debug/panels/pa_statecache.json
- `stats` · page:rendering · STATS → js/debug/panels/pa_stats.json
- `statsexport` · page:user · STATS EXPORT → js/debug/panels/pa_statsexport.json
- `sun` · page:sun · SUN → js/debug/panels/pa_sun.json
- `surface` · page:panels · SURFACE → js/debug/panels/pa_surface.json
- `trails` · page:rendering · TRAILS → js/debug/panels/pa_trails.json
- `trajectory` · page:physics · TRAJECTORY → js/debug/panels/pa_trajectory.json
- `updates` · page:rendering · UPDATES → js/debug/panels/pa_updates.json
