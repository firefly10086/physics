(() => {
      'use strict';

      // ============================================================
      // 1. Presets & Initial ExperimentConfig
      // ============================================================
      const PRESETS = {
        flat_push: {
          env: { g: 10, maxTime: 6 },
          trackMode: 'flat',
          segments: [
            { id: 'seg1', type: 'flat', length: 14, angleDeg: 0, muK: 0.25, muS: 0.25 }
          ],
          customMuS: false,
          endBoundary: 'wall_stop',
          block: { mass: 2, s0: 1.0, v0: 0 },
          externalForce: { magnitude: 12, angleDeg: 0, relativeTo: 'track' }
        },
        incline_critical: {
          env: { g: 10, maxTime: 6 },
          trackMode: 'incline',
          segments: [
            { id: 'seg1', type: 'incline', length: 10, angleDeg: 30, muK: 0.58, muS: 0.58 }
          ],
          customMuS: false,
          endBoundary: 'wall_stop',
          block: { mass: 2, s0: 2.0, v0: 0 },
          externalForce: { magnitude: 0, angleDeg: 0, relativeTo: 'track' }
        },
        incline_to_flat: {
          env: { g: 10, maxTime: 8 },
          trackMode: 'incline_flat',
          segments: [
            { id: 'seg1', type: 'incline', length: 8, angleDeg: 30, muK: 0.15, muS: 0.15 },
            { id: 'seg2', type: 'flat', length: 12, angleDeg: 0, muK: 0.25, muS: 0.25 }
          ],
          customMuS: false,
          endBoundary: 'wall_stop',
          block: { mass: 2, s0: 1.4, v0: 0 },
          externalForce: { magnitude: 0, angleDeg: 0, relativeTo: 'track' }
        },
        angled_pull: {
          env: { g: 10, maxTime: 6 },
          trackMode: 'flat',
          segments: [
            { id: 'seg1', type: 'flat', length: 14, angleDeg: 0, muK: 0.30, muS: 0.30 }
          ],
          customMuS: false,
          endBoundary: 'wall_stop',
          block: { mass: 2, s0: 1.0, v0: 0 },
          externalForce: { magnitude: 15, angleDeg: 37, relativeTo: 'track' }
        },
        belt_flat: {
          env: { g: 10, maxTime: 6 },
          trackMode: 'flat',
          segments: [
            { id: 'seg1', type: 'flat', length: 14, angleDeg: 0, muK: 0.20, muS: 0.20, beltSpeed: 4 }
          ],
          customMuS: false,
          endBoundary: 'open',
          block: { mass: 2, s0: 1.0, v0: 0 },
          externalForce: { magnitude: 0, angleDeg: 0, relativeTo: 'track' }
        },
        belt_incline: {
          env: { g: 10, maxTime: 4 },
          trackMode: 'incline',
          segments: [
            { id: 'seg1', type: 'incline', length: 14, angleDeg: 30, muK: 0.50, muS: 0.50, beltSpeed: 5 }
          ],
          customMuS: false,
          endBoundary: 'open',
          block: { mass: 2, s0: 1.0, v0: 0 },
          externalForce: { magnitude: 0, angleDeg: 0, relativeTo: 'track' }
        },
        elastic_swap: {
          env: { g: 10, maxTime: 4 },
          trackMode: 'flat',
          segments: [
            { id: 'seg1', type: 'flat', length: 14, angleDeg: 0, muK: 0, muS: 0, beltSpeed: 0 }
          ],
          customMuS: false,
          endBoundary: 'wall_bounce',
          block: { mass: 2, s0: 2.0, v0: 6 },
          externalForce: { magnitude: 0, angleDeg: 0, relativeTo: 'track' },
          collision: { enabled: true, restitution: 1.0, massB: 2, sB0: 7.0, vB0: 0, autoSlow: true }
        },
        inelastic_stick: {
          env: { g: 10, maxTime: 4 },
          trackMode: 'flat',
          segments: [
            { id: 'seg1', type: 'flat', length: 14, angleDeg: 0, muK: 0, muS: 0, beltSpeed: 0 }
          ],
          customMuS: false,
          endBoundary: 'wall_stop',
          block: { mass: 2, s0: 2.0, v0: 6 },
          externalForce: { magnitude: 0, angleDeg: 0, relativeTo: 'track' },
          collision: { enabled: true, restitution: 0.0, massB: 4, sB0: 7.0, vB0: 0, autoSlow: true }
        },
        spring_wall: {
          env: { g: 10, maxTime: 5 },
          trackMode: 'flat',
          segments: [
            { id: 'seg1', type: 'flat', length: 14, angleDeg: 0, muK: 0, muS: 0, beltSpeed: 0 }
          ],
          customMuS: false,
          endBoundary: 'wall_stop',
          block: { mass: 2, s0: 2.0, v0: 6 },
          externalForce: { magnitude: 0, angleDeg: 0, relativeTo: 'track' },
          collision: { enabled: false, restitution: 1.0, massB: 2, sB0: 7.0, vB0: 0, autoSlow: true },
          spring: { enabled: true, mode: 'end_wall', k: 40, l0: 3.0 }
        },
        spring_blocks: {
          env: { g: 10, maxTime: 4 },
          trackMode: 'flat',
          segments: [
            { id: 'seg1', type: 'flat', length: 14, angleDeg: 0, muK: 0, muS: 0, beltSpeed: 0 }
          ],
          customMuS: false,
          endBoundary: 'wall_bounce',
          block: { mass: 2, s0: 1.5, v0: 6 },
          externalForce: { magnitude: 0, angleDeg: 0, relativeTo: 'track' },
          collision: { enabled: true, restitution: 1.0, massB: 2, sB0: 7.5, vB0: 0, autoSlow: true },
          spring: { enabled: true, mode: 'between_blocks', k: 20, l0: 2.5 }
        }
      };

      function ensureSpring(cfg) {
        if (!cfg.spring) {
          cfg.spring = { enabled: false, mode: 'end_wall', k: 40, l0: 3.0 };
        }
        return cfg.spring;
      }

      function ensureCollision(cfg) {
        if (!cfg.collision) {
          cfg.collision = { enabled: false, restitution: 1.0, massB: 2, sB0: 7.0, vB0: 0, autoSlow: true };
        }
        return cfg.collision;
      }

      const clone = (obj) => JSON.parse(JSON.stringify(obj));

      const state = {
        config: clone(PRESETS.incline_to_flat),
        activePreset: 'incline_to_flat',
        frames: [],
        collisionEvents: [],
        springMax: { dx: 0, t: 0 },
        refFrames: null,
        playback: {
          isPlaying: false,
          currentTime: 0,
          speed: 1
        },
        layers: {
          showForces: true,
          showDecomp: true,
          showVel: true,
          showLabel: true,
          showStrobe: true,
          strobeInterval: 0.3,
          activeChart: 'v'
        },
        drag: null // { type: 'block' | 'inclineTop' | 'force' | 'vel' }
      };

      // ============================================================
      // 2. Deterministic Physics Solver (1D Arc-Length Coordinate s)
      //    Positive s = from start of seg1 to end of last segment
      // ============================================================
      function getTotalLength(config) {
        return config.segments.reduce((acc, seg) => acc + seg.length, 0);
      }

      function getSegmentAt(config, s) {
        let start = 0;
        for (let i = 0; i < config.segments.length; i++) {
          const seg = config.segments[i];
          const end = start + seg.length;
          if (s <= end + 1e-9 || i === config.segments.length - 1) {
            return { seg, index: i, start, end };
          }
          start = end;
        }
        const last = config.segments[config.segments.length - 1];
        return { seg: last, index: config.segments.length - 1, start: getTotalLength(config) - last.length, end: getTotalLength(config) };
      }

      function degToRad(d) { return (d * Math.PI) / 180; }

      // Compute forces & acceleration for a given (s, v, segment)
      function evalInstant(config, s, v, seg) {
        const g = config.env.g;
        const m = Math.max(0.01, config.block.mass);
        const theta = degToRad(seg.type === 'incline' ? seg.angleDeg : 0);

        // Gravity along track (downslope = +s direction)
        const G = m * g;
        const Gx = G * Math.sin(theta);
        const Gy = G * Math.cos(theta);

        // External force decomposition relative to track tangent (+s = downslope/right)
        // Track angle in world coords is -theta (going down-right).
        const Fmag = Math.max(0, config.externalForce.magnitude);
        let alphaRel;
        if (config.externalForce.relativeTo === 'track') {
          alphaRel = degToRad(config.externalForce.angleDeg);
        } else {
          // world angle measured CCW from +x horizontal; track tangent is at -theta
          alphaRel = degToRad(config.externalForce.angleDeg) + theta;
        }
        const FextX = Fmag * Math.cos(alphaRel); // along +s
        const FextY = Fmag * Math.sin(alphaRel); // along outward normal (+n)

        // Normal force
        const rawN = Gy - FextY;
        const isLifted = rawN <= 1e-6;
        const N = Math.max(0, rawN);

        const muK = seg.muK;
        const muS = config.customMuS ? Math.max(0, seg.muS) : muK;
        const fMaxStatic = muS * N;
        const fKineticMag = muK * N;

        const vBelt = seg.beltSpeed || 0;
        const vRel = v - vBelt;
        const Fdrive = Gx + FextX;
        let f = 0;
        let frictionState = 'none';
        let a = 0;
        let isSync = false;

        if (isLifted || (muK === 0 && muS === 0)) {
          f = 0;
          frictionState = 'none';
          a = Fdrive / m;
        } else if (Math.abs(vRel) < 1e-6) {
          if (Math.abs(Fdrive) <= fMaxStatic + 1e-7) {
            f = -Fdrive;
            a = 0;
            isSync = Math.abs(vBelt) > 0.01;
            if (fMaxStatic > 1e-5 && Math.abs(Fdrive) >= 0.92 * fMaxStatic) {
              frictionState = 'impending';
            } else {
              frictionState = 'static';
            }
          } else {
            f = Fdrive > 0 ? -fKineticMag : fKineticMag;
            frictionState = 'kinetic';
            a = (Fdrive + f) / m;
          }
        } else {
          f = vRel > 0 ? -fKineticMag : fKineticMag;
          frictionState = 'kinetic';
          a = (Fdrive + f) / m;
        }

        const Fnet = Fdrive + f;
        return {
          a,
          frictionState,
          isLifted,
          isSync,
          vBelt,
          vRel,
          forces: { G, Gx, Gy, N, f, FextX, FextY, Fnet, fMaxStatic }
        };
      }

      const CONTACT_DIST = 0.9; // meters between block A center and block B center

      function evalInstantMass(config, s, v, seg, mass, applyExtForce) {
        const g = config.env.g;
        const m = Math.max(0.01, mass);
        const theta = degToRad(seg.type === 'incline' ? seg.angleDeg : 0);

        const G = m * g;
        const Gx = G * Math.sin(theta);
        const Gy = G * Math.cos(theta);

        let FextX = 0, FextY = 0;
        if (applyExtForce) {
          const Fmag = Math.max(0, config.externalForce.magnitude);
          let alphaRel;
          if (config.externalForce.relativeTo === 'track') {
            alphaRel = degToRad(config.externalForce.angleDeg);
          } else {
            alphaRel = degToRad(config.externalForce.angleDeg) + theta;
          }
          FextX = Fmag * Math.cos(alphaRel);
          FextY = Fmag * Math.sin(alphaRel);
        }

        const rawN = Gy - FextY;
        const isLifted = rawN <= 1e-6;
        const N = Math.max(0, rawN);

        const muK = seg.muK;
        const muS = config.customMuS ? Math.max(0, seg.muS) : muK;
        const fMaxStatic = muS * N;
        const fKineticMag = muK * N;

        const vBelt = seg.beltSpeed || 0;
        const vRel = v - vBelt;
        const Fdrive = Gx + FextX;
        let f = 0;
        let frictionState = 'none';
        let a = 0;
        let isSync = false;

        if (isLifted || (muK === 0 && muS === 0)) {
          f = 0;
          frictionState = 'none';
          a = Fdrive / m;
        } else if (Math.abs(vRel) < 1e-6) {
          if (Math.abs(Fdrive) <= fMaxStatic + 1e-7) {
            f = -Fdrive;
            a = 0;
            isSync = Math.abs(vBelt) > 0.01;
            frictionState = (fMaxStatic > 1e-5 && Math.abs(Fdrive) >= 0.92 * fMaxStatic) ? 'impending' : 'static';
          } else {
            f = Fdrive > 0 ? -fKineticMag : fKineticMag;
            frictionState = 'kinetic';
            a = (Fdrive + f) / m;
          }
        } else {
          f = vRel > 0 ? -fKineticMag : fKineticMag;
          frictionState = 'kinetic';
          a = (Fdrive + f) / m;
        }

        return {
          a, frictionState, isLifted, isSync, vBelt, vRel,
          forces: { G, Gx, Gy, N, f, FextX, FextY, Fnet: Fdrive + f, fMaxStatic }
        };
      }

      function simulate(config) {
        const col = ensureCollision(config);
        const sp = ensureSpring(config);
        const dtSub = sp.enabled ? 0.001 : 0.002;
        const sampleDt = 0.02;
        const maxTime = config.env.maxTime;
        const totalLen = getTotalLength(config);
        const geom = buildWorldGeometry(config);
        const mA = Math.max(0.01, config.block.mass);
        const mB = Math.max(0.01, col.massB);
        const g = config.env.g;

        let t = 0;
        let sA = Math.max(0, Math.min(totalLen, config.block.s0));
        let vA = config.block.v0;
        let sB = col.enabled ? Math.max(sA + CONTACT_DIST, Math.min(totalLen, col.sB0)) : totalLen + 10;
        let vB = col.enabled ? col.vB0 : 0;
        let stuck = false;
        let heatQ = 0;
        let workF = 0;
        let collisionLoss = 0;
        let maxDx = 0, maxDxT = 0;
        let stoppedA = false;
        let stoppedB = false;

        const frames = [];
        const events = [];
        let nextSample = 0;

        const calcSpring = (posA, posB) => {
          if (!sp.enabled) return { fOnA: 0, fOnB: 0, dx: 0, es: 0, active: false };
          const k = Math.max(1, sp.k);
          const l0 = Math.max(0.5, sp.l0);
          if (sp.mode === 'between_blocks' && col.enabled && !stuck) {
            const gap = (posB - posA) - CONTACT_DIST;
            if (gap < l0) {
              const dx = l0 - gap;
              const f = k * dx;
              return { fOnA: -f, fOnB: f, dx, es: 0.5 * k * dx * dx, active: true };
            }
          } else if (sp.mode === 'end_wall') {
            const freeEnd = totalLen - l0;
            const posEdge = posA + CONTACT_DIST / 2;
            if (posEdge > freeEnd) {
              const dx = posEdge - freeEnd;
              const f = k * dx;
              return { fOnA: -f, fOnB: 0, dx, es: 0.5 * k * dx * dx, active: true };
            }
          }
          return { fOnA: 0, fOnB: 0, dx: 0, es: 0, active: false };
        };

        const pushFrame = (time) => {
          const infoA = getSegmentAt(config, sA);
          const effMass = stuck ? (mA + mB) : mA;
          let resA = evalInstantMass(config, sA, vA, infoA.seg, effMass, true);
          if (stoppedA && Math.abs(vA) < 1e-6) {
            resA = { ...resA, a: 0, frictionState: resA.frictionState === 'none' ? 'none' : 'static' };
          }
          const wPosA = sToWorld(geom, sA);
          let ek = 0.5 * mA * vA * vA;
          let ep = mA * g * Math.max(0, wPosA.y);
          let pA = mA * vA;
          let pB = 0;
          let aB = 0;

          if (col.enabled) {
            const wPosB = sToWorld(geom, sB);
            ek += 0.5 * mB * vB * vB;
            ep += mB * g * Math.max(0, wPosB.y);
            pB = mB * vB;
            if (stuck) {
              aB = resA.a;
            } else {
              const infoB = getSegmentAt(config, sB);
              const resB = evalInstantMass(config, sB, vB, infoB.seg, mB, false);
              aB = (stoppedB && Math.abs(vB) < 1e-6) ? 0 : resB.a;
            }
          }

          frames.push({
            t: Number(time.toFixed(4)),
            s: sA, v: vA, a: resA.a,
            sB: col.enabled ? sB : null,
            vB: col.enabled ? vB : null,
            aB: col.enabled ? aB : null,
            stuck,
            segmentId: infoA.seg.id,
            segmentIndex: infoA.index,
            frictionState: resA.frictionState,
            isLifted: resA.isLifted,
            isSync: resA.isSync,
            vBelt: resA.vBelt,
            forces: resA.forces,
            momentum: { pA, pB, pTotal: pA + pB },
            spring: calcSpring(sA, sB),
            energy: { ek, ep, es: calcSpring(sA, sB).es, q: heatQ, wf: workF, loss: collisionLoss }
          });
        };

        pushFrame(0);
        nextSample = sampleDt;

        let guard = 0;
        const maxSteps = Math.ceil(maxTime / dtSub) + 300;
        let lastEventT = -1;

        while (t < maxTime - 1e-9 && guard < maxSteps) {
          guard++;
          const step = Math.min(dtSub, maxTime - t);
          const infoA = getSegmentAt(config, sA);
          const effMass = stuck ? (mA + mB) : mA;
          const spNow = calcSpring(sA, sB);
          if (spNow.dx > maxDx) { maxDx = spNow.dx; maxDxT = t; }
          const instA = evalInstantMass(config, sA, vA, infoA.seg, effMass, true);
          const aSpringA = spNow.fOnA / effMass;
          const aEffA = instA.a + aSpringA;

          // Step A
          let dsA = 0;
          if (stoppedA && !stuck) {
            const atStart = sA <= 1e-6;
            const atEnd = sA >= totalLen - 1e-6;
            if ((atStart && instA.a > 1e-6) || (atEnd && instA.a < -1e-6)) {
              stoppedA = false;
            }
          }
          if (!stoppedA) {
            const vBelt = instA.vBelt || 0;
            const vRelA = vA - vBelt;
            const vNextA = vA + aEffA * step;
            const vRelNextA = vNextA - vBelt;
            if (vRelA * vRelNextA < 0 && Math.abs(instA.a) > 1e-9) {
              const tCross = -vRelA / instA.a;
              if (tCross > 1e-9 && tCross < step) {
                dsA = vA * tCross + 0.5 * instA.a * tCross * tCross;
                const dsRel = vRelA * tCross + 0.5 * instA.a * tCross * tCross;
                if (instA.frictionState === 'kinetic') heatQ += Math.abs(instA.forces.f * dsRel);
                workF += instA.forces.FextX * dsA;
                sA += dsA;
                vA = vBelt;
                if (stuck) { sB = sA + CONTACT_DIST; vB = vA; }
                t += tCross;
                pushFrame(t);
                continue;
              }
            }
            dsA = vNextA * step;
            const dsRelA = (vNextA - vBelt) * step;
            if (instA.frictionState === 'kinetic') heatQ += Math.abs(instA.forces.f * dsRelA);
            workF += instA.forces.FextX * dsA;
            sA += dsA;
            vA = vNextA;
          }

          // Step B (if enabled)
          if (col.enabled) {
            if (stuck) {
              sB = sA + CONTACT_DIST;
              vB = vA;
              // Boundary for combined system
              if (config.endBoundary !== 'open') {
                if (sA <= 0) {
                  sA = 0; sB = CONTACT_DIST;
                  vA = config.endBoundary === 'wall_bounce' ? Math.abs(vA) : 0;
                  vB = vA;
                  if (config.endBoundary === 'wall_stop') stoppedA = true;
                } else if (sB >= totalLen) {
                  sB = totalLen; sA = totalLen - CONTACT_DIST;
                  vA = config.endBoundary === 'wall_bounce' ? -Math.abs(vA) : 0;
                  vB = vA;
                  if (config.endBoundary === 'wall_stop') stoppedA = true;
                }
              }
            } else {
              const infoB = getSegmentAt(config, sB);
              const instB = evalInstantMass(config, sB, vB, infoB.seg, mB, false);
              const aEffB = instB.a + (spNow.fOnB / mB);
              if (stoppedB) {
                const atStartB = sB <= CONTACT_DIST;
                const atEndB = sB >= totalLen - 1e-6;
                if ((atStartB && instB.a > 1e-6) || (atEndB && instB.a < -1e-6)) {
                  stoppedB = false;
                }
              }
              if (!stoppedB) {
                const vBeltB = instB.vBelt || 0;
                const vRelB = vB - vBeltB;
                const vNextB = vB + aEffB * step;
                const dsB = vNextB * step;
                const dsRelB = (vNextB - vBeltB) * step;
                if (instB.frictionState === 'kinetic') heatQ += Math.abs(instB.forces.f * dsRelB);
                sB += dsB;
                vB = vNextB;
              }

              // Boundary check for A and B separately
              if (config.endBoundary !== 'open') {
                if (sA <= 0) {
                  sA = 0;
                  if (config.endBoundary === 'wall_bounce') vA = Math.abs(vA);
                  else { vA = 0; stoppedA = true; }
                } else if (sA >= totalLen) {
                  sA = totalLen;
                  if (config.endBoundary === 'wall_bounce') vA = -Math.abs(vA);
                  else { vA = 0; stoppedA = true; }
                }
                if (sB <= 0) {
                  sB = 0;
                  if (config.endBoundary === 'wall_bounce') vB = Math.abs(vB);
                  else { vB = 0; stoppedB = true; }
                } else if (sB >= totalLen) {
                  sB = totalLen;
                  if (config.endBoundary === 'wall_bounce') vB = -Math.abs(vB);
                  else { vB = 0; stoppedB = true; }
                }
              }

              // Collision check between A and B
              if (sB - sA <= CONTACT_DIST && (vA - vB) > 1e-5) {
                const e = Math.max(0, Math.min(1, col.restitution));
                const mid = (sA + sB) / 2;
                sA = mid - CONTACT_DIST / 2;
                sB = mid + CONTACT_DIST / 2;

                const ekBefore = 0.5 * mA * vA * vA + 0.5 * mB * vB * vB;
                const vA0 = vA, vB0 = vB;
                const vA1 = (mA * vA0 + mB * vB0 - mB * e * (vA0 - vB0)) / (mA + mB);
                const vB1 = (mA * vA0 + mB * vB0 + mA * e * (vA0 - vB0)) / (mA + mB);
                const ekAfter = 0.5 * mA * vA1 * vA1 + 0.5 * mB * vB1 * vB1;
                const dEk = Math.max(0, ekBefore - ekAfter);
                collisionLoss += dEk;

                vA = vA1;
                vB = vB1;
                stoppedA = false;
                stoppedB = false;
                if (e < 1e-4) stuck = true;

                if (t - lastEventT > 0.05) {
                  events.push({ t: Number((t + step).toFixed(3)), s: mid, vA0, vB0, vA1, vB1, deltaEk: dEk });
                  lastEventT = t;
                }
                pushFrame(t + step);
              }
            }
          } else {
            // Single-block boundary check
            if (config.endBoundary !== 'open') {
              if (sA <= 0) {
                sA = 0;
                if (config.endBoundary === 'wall_bounce') vA = Math.abs(vA);
                else { vA = 0; stoppedA = true; }
              } else if (sA >= totalLen) {
                sA = totalLen;
                if (config.endBoundary === 'wall_bounce') vA = -Math.abs(vA);
                else { vA = 0; stoppedA = true; }
              }
            }
          }

          t += step;
          if (t + 1e-9 >= nextSample) {
            pushFrame(t);
            nextSample += sampleDt;
          }
        }

        if (frames.length === 0 || frames[frames.length - 1].t < maxTime - 1e-4) {
          pushFrame(maxTime);
        }
        state.collisionEvents = events;
        state.springMax = { dx: maxDx, t: maxDxT };
        return frames;
      }

      function sampleFrameAt(frames, t) {
        if (!frames || frames.length === 0) return null;
        if (t <= frames[0].t) return frames[0];
        if (t >= frames[frames.length - 1].t) return frames[frames.length - 1];
        let lo = 0, hi = frames.length - 1;
        while (lo + 1 < hi) {
          const mid = (lo + hi) >> 1;
          if (frames[mid].t <= t) lo = mid;
          else hi = mid;
        }
        const f0 = frames[lo], f1 = frames[hi];
        const span = f1.t - f0.t;
        if (span < 1e-9) return f0;
        const alpha = (t - f0.t) / span;
        return {
          ...f0,
          t,
          s: f0.s + (f1.s - f0.s) * alpha,
          v: f0.v + (f1.v - f0.v) * alpha,
          a: f0.a,
          sB: f0.sB !== null ? f0.sB + (f1.sB - f0.sB) * alpha : null,
          vB: f0.vB !== null ? f0.vB + (f1.vB - f0.vB) * alpha : null,
          aB: f0.aB,
          momentum: {
            pA: f0.momentum.pA + (f1.momentum.pA - f0.momentum.pA) * alpha,
            pB: f0.momentum.pB + (f1.momentum.pB - f0.momentum.pB) * alpha,
            pTotal: f0.momentum.pTotal + (f1.momentum.pTotal - f0.momentum.pTotal) * alpha
          },
          energy: {
            ek: f0.energy.ek + (f1.energy.ek - f0.energy.ek) * alpha,
            ep: f0.energy.ep + (f1.energy.ep - f0.energy.ep) * alpha,
            es: (f0.energy.es || 0) + ((f1.energy.es || 0) - (f0.energy.es || 0)) * alpha,
            q: f0.energy.q + (f1.energy.q - f0.energy.q) * alpha,
            wf: f0.energy.wf + (f1.energy.wf - f0.energy.wf) * alpha,
            loss: (f0.energy.loss || 0) + ((f1.energy.loss || 0) - (f0.energy.loss || 0)) * alpha
          }
        };
      }

      // ============================================================
      // 3. Coordinate Mapping (Arc-Length s <-> World (m) <-> Canvas px)
      // ============================================================
      function buildWorldGeometry(config) {
        const pts = [{ x: 0, y: 0, s: 0, theta: 0 }];
        let x = 0, y = 0, s = 0;
        for (const seg of config.segments) {
          const theta = degToRad(seg.type === 'incline' ? seg.angleDeg : 0);
          x += seg.length * Math.cos(theta);
          y -= seg.length * Math.sin(theta); // world y up
          s += seg.length;
          pts.push({ x, y, s, theta });
        }
        // Shift so lowest y is at 0
        const minY = Math.min(...pts.map(p => p.y));
        const shifted = pts.map(p => ({ ...p, y: p.y - minY }));
        const maxX = Math.max(...shifted.map(p => p.x));
        const maxY = Math.max(...shifted.map(p => p.y));
        return { pts: shifted, maxX, maxY, totalLen: s };
      }

      function computeViewport(geom, width, height) {
        const padLeft = 56;
        const padRight = 56;
        const padTop = 76;
        const padBottom = 68;
        const availW = Math.max(120, width - padLeft - padRight);
        const availH = Math.max(120, height - padTop - padBottom);
        const worldW = Math.max(4, geom.maxX);
        const worldH = Math.max(2.5, geom.maxY + 2.2);
        const scale = Math.min(availW / worldW, availH / worldH);
        const drawW = worldW * scale;
        const offsetX = padLeft + (availW - drawW) / 2;
        const baseY = height - padBottom;
        return {
          scale,
          offsetX,
          baseY,
          toCanvas(wx, wy) {
            return { x: offsetX + wx * scale, y: baseY - wy * scale };
          },
          toWorld(cx, cy) {
            return { x: (cx - offsetX) / scale, y: (baseY - cy) / scale };
          }
        };
      }

      function sToWorld(geom, s) {
        const pts = geom.pts;
        if (s <= 0) {
          const theta = pts[1].theta;
          return { x: pts[0].x + s * Math.cos(theta), y: pts[0].y - s * Math.sin(theta), theta };
        }
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          if (s <= b.s || i === pts.length - 2) {
            const ds = s - a.s;
            return {
              x: a.x + ds * Math.cos(b.theta),
              y: a.y - ds * Math.sin(b.theta),
              theta: b.theta
            };
          }
        }
        const last = pts[pts.length - 1];
        return { x: last.x, y: last.y, theta: last.theta };
      }

      // ============================================================
      // 4. Canvas Rendering
      // ============================================================
      const simCanvas = document.getElementById('simCanvas');
      const simCtx = simCanvas.getContext('2d');
      const chartCanvas = document.getElementById('chartCanvas');
      const chartCtx = chartCanvas.getContext('2d');

      let lastHandles = { block: null, inclineTop: null, forceTip: null, velTip: null };

      function resizeCanvas(canvas) {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(10, Math.floor(rect.width));
        const h = Math.max(10, Math.floor(rect.height));
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { w, h };
      }

      function drawArrow(ctx, x1, y1, x2, y2, color, width, label, dashed = false) {
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 3) return;
        const angle = Math.atan2(dy, dx);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        if (dashed) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);

        const headLen = Math.min(10, Math.max(6, len * 0.3));
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();

        if (label) {
          const fs = window.__largeCanvasFont ? 14 : 11;
          ctx.font = (window.__largeCanvasFont ? '700 ' : '600 ') + fs + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
          const pad = len < 22 ? (fs >= 14 ? 26 : 22) : (fs >= 14 ? 16 : 12);
          const lx = x2 + Math.cos(angle) * pad;
          const ly = y2 + Math.sin(angle) * pad;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const metrics = ctx.measureText(label);
          const halfH = Math.round(fs * 0.65);
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fillRect(lx - metrics.width / 2 - 4, ly - halfH, metrics.width + 8, halfH * 2);
          ctx.fillStyle = color;
          ctx.fillText(label, lx, ly);
        }
        ctx.restore();
      }

      function renderSim() {
        const { w, h } = resizeCanvas(simCanvas);
        const ctx = simCtx;
        ctx.clearRect(0, 0, w, h);

        const geom = buildWorldGeometry(state.config);
        const vp = computeViewport(geom, w, h);

        // Background subtle blueprint grid (1m spacing)
        ctx.save();
        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1;
        const stepPx = vp.scale;
        if (stepPx >= 14) {
          for (let x = vp.offsetX % stepPx; x < w; x += stepPx) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
          }
          for (let y = vp.baseY % stepPx; y < h; y += stepPx) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
          }
        }
        ctx.restore();

        // Ground baseline
        ctx.save();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, vp.baseY);
        ctx.lineTo(w, vp.baseY);
        ctx.stroke();
        ctx.restore();

        // Draw track segments (filled wedge for incline + crisp top surface)
        const pts = geom.pts;
        for (let i = 0; i < state.config.segments.length; i++) {
          const seg = state.config.segments[i];
          const p0 = vp.toCanvas(pts[i].x, pts[i].y);
          const p1 = vp.toCanvas(pts[i + 1].x, pts[i + 1].y);

          // Filled polygon beneath track
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p1.x, vp.baseY);
          ctx.lineTo(p0.x, vp.baseY);
          ctx.closePath();
          ctx.fillStyle = seg.type === 'incline' ? '#eef2ff' : '#f1f5f9';
          ctx.fill();

          // Surface hatching based on friction
          const dx = p1.x - p0.x, dy = p1.y - p0.y;
          const lenPx = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          ctx.strokeStyle = seg.muK > 0.01 ? '#94a3b8' : '#cbd5e1';
          ctx.lineWidth = seg.muK > 0.01 ? 1.2 : 0.8;
          if (seg.muK > 0.01) {
            const hatchGap = Math.max(6, 18 - seg.muK * 12);
            for (let d = 6; d < lenPx - 4; d += hatchGap) {
              const hx = p0.x + Math.cos(angle) * d;
              const hy = p0.y + Math.sin(angle) * d;
              ctx.beginPath();
              ctx.moveTo(hx, hy);
              ctx.lineTo(hx - Math.cos(angle - 0.65) * 6, hy - Math.sin(angle - 0.65) * 6);
              ctx.stroke();
            }
          }

          // Conveyor belt visuals if beltSpeed != 0
          const vBelt = seg.beltSpeed || 0;
          if (Math.abs(vBelt) > 0.01) {
            ctx.save();
            // Thick dark belt band
            ctx.strokeStyle = '#0891b2';
            ctx.lineWidth = 10;
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(p0.x, p0.y + 4); ctx.lineTo(p1.x, p1.y + 4); ctx.stroke();

            // Moving dashes showing belt motion
            ctx.strokeStyle = '#cffafe';
            ctx.lineWidth = 2.5;
            ctx.setLineDash([8, 12]);
            ctx.lineDashOffset = -(vBelt * state.playback.currentTime * vp.scale);
            ctx.beginPath(); ctx.moveTo(p0.x, p0.y + 4); ctx.lineTo(p1.x, p1.y + 4); ctx.stroke();
            ctx.setLineDash([]);

            // Pulley rollers at both ends
            const drawRoller = (rp) => {
              ctx.fillStyle = '#ffffff';
              ctx.strokeStyle = '#0e7490';
              ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.arc(rp.x, rp.y + 4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              const rot = (vBelt * state.playback.currentTime * 3);
              ctx.beginPath();
              ctx.moveTo(rp.x + Math.cos(rot) * 5, rp.y + 4 + Math.sin(rot) * 5);
              ctx.lineTo(rp.x - Math.cos(rot) * 5, rp.y + 4 - Math.sin(rot) * 5);
              ctx.stroke();
            };
            drawRoller(p0);
            drawRoller(p1);

            // Belt speed label
            const mx = (p0.x + p1.x) / 2;
            const my = (p0.y + p1.y) / 2 + 24;
            ctx.fillStyle = '#0e7490';
            ctx.font = '600 11px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`传送带 vᵦ=${vBelt > 0 ? '+' : ''}${vBelt.toFixed(1)}m/s ${vBelt > 0 ? '→' : '←'}`, mx, my);
            ctx.restore();
          }

          // Track top line
          ctx.strokeStyle = Math.abs(vBelt) > 0.01 ? '#0e7490' : '#334155';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          // Distance ticks every 2m along segment
          ctx.fillStyle = '#64748b';
          ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textAlign = 'center';
          const tickStep = seg.length > 10 ? 2 : 1;
          for (let m = (i === 0 ? 0 : tickStep); m <= seg.length; m += tickStep) {
            const tx = p0.x + (m / seg.length) * dx;
            const ty = p0.y + (m / seg.length) * dy;
            const nx = -Math.sin(angle), ny = Math.cos(angle);
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(tx + nx * 5, ty + ny * 5);
            ctx.stroke();
            ctx.fillText(`${pts[i].s + m}m`, tx + nx * 15, ty + ny * 15);
          }

          // Incline angle arc
          if (seg.type === 'incline' && seg.angleDeg >= 3) {
            const r = Math.min(46, lenPx * 0.25);
            ctx.strokeStyle = '#4f46e5';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, r, Math.PI, Math.PI + pts[i + 1].theta, false);
            ctx.stroke();
            ctx.fillStyle = '#4f46e5';
            ctx.font = '600 11px -apple-system, BlinkMacSystemFont, sans-serif';
            const midA = Math.PI + pts[i + 1].theta / 2;
            ctx.fillText(`${seg.angleDeg}°`, p1.x + Math.cos(midA) * (r + 16), p1.y + Math.sin(midA) * (r + 16));
          }
          ctx.restore();
        }

        // End walls if not open
        if (state.config.endBoundary !== 'open') {
          const pStart = vp.toCanvas(pts[0].x, pts[0].y);
          const pEnd = vp.toCanvas(pts[pts.length - 1].x, pts[pts.length - 1].y);
          const wallColor = state.config.endBoundary === 'wall_bounce' ? '#0284c7' : '#475569';
          const drawWall = (p, theta) => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(theta);
            ctx.fillStyle = wallColor;
            ctx.fillRect(-4, -36, 8, 38);
            ctx.restore();
          };
          drawWall(pStart, pts[1].theta);
          drawWall(pEnd, pts[pts.length - 1].theta);
        }

        // Draggable incline top handle
        lastHandles.inclineTop = null;
        if (state.config.segments[0].type === 'incline') {
          const pTop = vp.toCanvas(pts[0].x, pts[0].y);
          lastHandles.inclineTop = { x: pTop.x, y: pTop.y };
          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#4f46e5';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(pTop.x, pTop.y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Block geometry: lock visual width to CONTACT_DIST * vp.scale so collision & stuck contact have zero gap
        const blockW = CONTACT_DIST * vp.scale;
        const blockH = Math.max(22, Math.min(38, blockW * 0.62));

        const drawGhostBlock = (frame, alpha, stroke, fill, dashed) => {
          const wPos = sToWorld(geom, frame.s);
          const c = vp.toCanvas(wPos.x, wPos.y);
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(wPos.theta);
          ctx.globalAlpha = alpha;
          if (dashed) ctx.setLineDash([4, 3]);
          ctx.fillStyle = fill;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1.5;
          ctx.fillRect(-blockW / 2, -blockH, blockW, blockH);
          ctx.strokeRect(-blockW / 2, -blockH, blockW, blockH);
          ctx.restore();
        };

        // Reference ghost block (locked comparison)
        if (state.refFrames && state.refFrames.length > 0) {
          const refNow = sampleFrameAt(state.refFrames, state.playback.currentTime);
          if (refNow) {
            drawGhostBlock(refNow, 0.75, '#64748b', 'rgba(148,163,184,0.2)', true);
          }
        }

        // Strobe ghosts up to currentTime
        if (state.layers.showStrobe) {
          const interval = state.layers.strobeInterval;
          for (let ts = 0; ts < state.playback.currentTime - 0.04; ts += interval) {
            const sf = sampleFrameAt(state.frames, ts);
            if (!sf) continue;
            const ratio = Math.max(0.15, Math.min(0.45, 0.12 + 0.35 * (ts / Math.max(0.1, state.playback.currentTime))));
            drawGhostBlock(sf, ratio, '#4f46e5', 'rgba(79,70,229,0.12)', false);
          }
        }

        // Current frame block
        const cur = sampleFrameAt(state.frames, state.playback.currentTime);
        if (!cur) return;

        const wPos = sToWorld(geom, cur.s);
        const cPos = vp.toCanvas(wPos.x, wPos.y);
        const theta = wPos.theta;

        // Block center in canvas coords
        const centerX = cPos.x + Math.sin(theta) * (blockH / 2);
        const centerY = cPos.y - Math.cos(theta) * (blockH / 2);
        lastHandles.block = { x: centerX, y: centerY };

        ctx.save();
        ctx.translate(cPos.x, cPos.y);
        ctx.rotate(theta);
        // Subtle shadow
        ctx.fillStyle = 'rgba(15,23,42,0.12)';
        ctx.fillRect(-blockW / 2 + 2, -blockH + 3, blockW, blockH);
        // Body
        ctx.fillStyle = '#3b82f6';
        ctx.strokeStyle = '#1e3a8a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-blockW / 2, -blockH, blockW, blockH, 4);
        ctx.fill();
        ctx.stroke();
        // Mass label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.config.collision?.enabled ? `A ${state.config.block.mass}kg` : `${state.config.block.mass}kg`, 0, -blockH / 2);
        ctx.restore();

        // Draw Block B if collision module is enabled
        if (state.config.collision?.enabled && cur.sB !== null) {
          const wPosB = sToWorld(geom, cur.sB);
          const cPosB = vp.toCanvas(wPosB.x, wPosB.y);
          const thB = wPosB.theta;
          ctx.save();
          ctx.translate(cPosB.x, cPosB.y);
          ctx.rotate(thB);
          ctx.fillStyle = 'rgba(15,23,42,0.12)';
          ctx.fillRect(-blockW / 2 + 2, -blockH + 3, blockW, blockH);
          ctx.fillStyle = '#7c3aed';
          ctx.strokeStyle = '#4c1d95';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-blockW / 2, -blockH, blockW, blockH, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`B ${state.config.collision.massB}kg`, 0, -blockH / 2);
          ctx.restore();

          if (state.layers.showVel && Math.abs(cur.vB) > 0.08) {
            const bCx = cPosB.x + Math.sin(thB) * (blockH / 2);
            const bCy = cPosB.y - Math.cos(thB) * (blockH / 2);
            const bTx = Math.cos(thB), bTy = Math.sin(thB);
            const bNx = Math.sin(thB), bNy = -Math.cos(thB);
            const bOff = blockH * 0.5 + 32;
            drawArrow(ctx, bCx + bNx * bOff, bCy + bNy * bOff, bCx + bNx * bOff + bTx * cur.vB * 12, bCy + bNy * bOff + bTy * cur.vB * 12, '#7c3aed', 2.2, `vB=${cur.vB.toFixed(2)}`);
          }

          // Collision impact flash ring
          for (const ev of state.collisionEvents) {
            const dtEv = state.playback.currentTime - ev.t;
            if (dtEv >= -0.04 && dtEv <= 0.45) {
              const evPos = sToWorld(geom, ev.s);
              const ec = vp.toCanvas(evPos.x, evPos.y);
              const progress = Math.max(0, dtEv / 0.45);
              ctx.save();
              ctx.strokeStyle = `rgba(217,119,6,${1 - progress})`;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(ec.x, ec.y - blockH / 2, 10 + progress * 28, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = '#b45309';
              ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(`碰! t=${ev.t.toFixed(2)}s`, ec.x, ec.y - blockH - 46 - progress * 6);
              ctx.restore();
            }
          }
        }

        // Draw Light Spring (coiled zigzag)
        const spCfg = ensureSpring(state.config);
        if (spCfg.enabled) {
          const drawCoil = (p1, p2, dxVal, l0Meters) => {
            const dx = p2.x - p1.x, dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy);
            if (len < 6) return;
            const ang = Math.atan2(dy, dx);
            const coils = 10;
            const amp = Math.min(11, 6 + dxVal * 2.5);
            const ratio = Math.min(1, dxVal / Math.max(0.5, l0Meters));
            // Shift from teal -> amber -> rose as compressed
            const colStroke = ratio > 0.65 ? '#e11d48' : ratio > 0.25 ? '#d97706' : '#0d9488';

            ctx.save();
            ctx.translate(p1.x, p1.y);
            ctx.rotate(ang);
            ctx.strokeStyle = colStroke;
            ctx.lineWidth = 2.4;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            const lead = Math.min(8, len * 0.1);
            ctx.lineTo(lead, 0);
            const span = Math.max(2, len - 2 * lead);
            for (let i = 0; i < coils; i++) {
              const xMid = lead + ((i + 0.5) / coils) * span;
              const yMid = (i % 2 === 0 ? -1 : 1) * amp;
              ctx.lineTo(xMid, yMid);
            }
            ctx.lineTo(len - lead, 0);
            ctx.lineTo(len, 0);
            ctx.stroke();

            if (dxVal > 0.02) {
              ctx.fillStyle = colStroke;
              ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(`Δx=${dxVal.toFixed(2)}m`, len / 2, -amp - 8);
            }
            ctx.restore();
          };

          const spNow = cur.spring || { dx: 0 };
          if (spCfg.mode === 'end_wall') {
            const totalLen = getTotalLength(state.config);
            const pWall = vp.toCanvas(sToWorld(geom, totalLen).x, sToWorld(geom, totalLen).y);
            const edgeS = Math.max(cur.s + CONTACT_DIST / 2, totalLen - spCfg.l0);
            const pFree = vp.toCanvas(sToWorld(geom, edgeS).x, sToWorld(geom, edgeS).y);
            drawCoil({ x: pFree.x, y: pFree.y - blockH / 2 }, { x: pWall.x, y: pWall.y - blockH / 2 }, spNow.dx, spCfg.l0);
          } else if (spCfg.mode === 'between_blocks' && state.config.collision?.enabled && cur.sB !== null) {
            const gap = (cur.sB - cur.s) - CONTACT_DIST;
            const sRight = cur.sB - CONTACT_DIST / 2;
            const sLeft = Math.max(cur.s + CONTACT_DIST / 2, sRight - spCfg.l0);
            const pL = vp.toCanvas(sToWorld(geom, sLeft).x, sToWorld(geom, sLeft).y);
            const pR = vp.toCanvas(sToWorld(geom, sRight).x, sToWorld(geom, sRight).y);
            drawCoil({ x: pL.x, y: pL.y - blockH / 2 }, { x: pR.x, y: pR.y - blockH / 2 }, gap < spCfg.l0 ? spCfg.l0 - gap : 0, spCfg.l0);
          }
        }

        // Force & velocity scaling
        const maxFRef = Math.max(20, state.config.block.mass * state.config.env.g, state.config.externalForce.magnitude);
        const forceScale = 70 / maxFRef; // px per N
        const velScale = 12; // px per m/s

        // Unit vectors in canvas coordinates (y down!)
        const tx = Math.cos(theta), ty = Math.sin(theta);       // along +s (downslope/right)
        const nx = Math.sin(theta), ny = -Math.cos(theta);      // outward normal (up-right on slope)

        lastHandles.forceTip = null;
        lastHandles.velTip = null;

        if (state.layers.showForces) {
          const f = cur.forces;
          // Gravity G (straight down)
          drawArrow(ctx, centerX, centerY, centerX, centerY + f.G * forceScale, '#e11d48', 2.2, `G=${f.G.toFixed(1)}N`);

          // Gravity decomposition on incline
          if (state.layers.showDecomp && Math.abs(theta) > 0.02) {
            const gxEndX = centerX + tx * f.Gx * forceScale;
            const gxEndY = centerY + ty * f.Gx * forceScale;
            const gyEndX = centerX - nx * f.Gy * forceScale;
            const gyEndY = centerY - ny * f.Gy * forceScale;
            const gEndX = centerX;
            const gEndY = centerY + f.G * forceScale;

            ctx.save();
            ctx.strokeStyle = 'rgba(225,29,72,0.4)';
            ctx.setLineDash([3, 3]);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(gxEndX, gxEndY); ctx.lineTo(gEndX, gEndY);
            ctx.moveTo(gyEndX, gyEndY); ctx.lineTo(gEndX, gEndY);
            ctx.stroke();
            ctx.restore();

            drawArrow(ctx, centerX, centerY, gxEndX, gxEndY, '#fb7185', 1.5, `Gₓ=${f.Gx.toFixed(1)}`, true);
            drawArrow(ctx, centerX, centerY, gyEndX, gyEndY, '#fb7185', 1.5, `Gᵧ=${f.Gy.toFixed(1)}`, true);
          }

          // Normal Force N
          if (f.N > 0.05) {
            drawArrow(ctx, centerX, centerY, centerX + nx * f.N * forceScale, centerY + ny * f.N * forceScale, '#059669', 2.2, `N=${f.N.toFixed(1)}N`);
          }

          // Friction f
          if (Math.abs(f.f) > 0.05) {
            drawArrow(ctx, centerX, centerY, centerX + tx * f.f * forceScale, centerY + ty * f.f * forceScale, '#d97706', 2.2, `f=${Math.abs(f.f).toFixed(1)}N`);
          }

          // External force F (draggable handle)
          const fx = f.FextX * forceScale;
          const fy = f.FextY * forceScale;
          const fEndX = centerX + tx * fx + nx * fy;
          const fEndY = centerY + ty * fx + ny * fy;
          if (state.config.externalForce.magnitude > 0.2) {
            drawArrow(ctx, centerX, centerY, fEndX, fEndY, '#4f46e5', 2.4, `F=${state.config.externalForce.magnitude.toFixed(0)}N`);
          }
          // Subtle handle dot when paused at t=0
          if (!state.playback.isPlaying && Math.abs(state.playback.currentTime) < 0.05) {
            const hx = state.config.externalForce.magnitude > 0.2 ? fEndX : centerX + tx * 34;
            const hy = state.config.externalForce.magnitude > 0.2 ? fEndY : centerY + ty * 34;
            lastHandles.forceTip = { x: hx, y: hy };
            if (state.config.externalForce.magnitude > 0.2) {
              ctx.save();
              ctx.fillStyle = '#ffffff';
              ctx.strokeStyle = '#4f46e5';
              ctx.lineWidth = 2;
              ctx.beginPath(); ctx.arc(hx, hy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.restore();
            }
          }
        }

        // Velocity vector v
        if (state.layers.showVel) {
          const vMag = cur.v;
          const vEndX = centerX + tx * vMag * velScale;
          const vEndY = centerY + ty * vMag * velScale;
          if (Math.abs(vMag) > 0.08) {
            const vOff = blockH * 0.5 + 16;
            drawArrow(ctx, centerX + nx * vOff, centerY + ny * vOff, vEndX + nx * vOff, vEndY + ny * vOff, '#0284c7', 2.2, `v=${vMag.toFixed(2)}`);
          }
          if (!state.playback.isPlaying && Math.abs(state.playback.currentTime) < 0.05 && Math.abs(vMag) > 0.2) {
            const vOffTip = blockH * 0.5 + 16;
            lastHandles.velTip = { x: vEndX + nx * vOffTip, y: vEndY + ny * vOffTip };
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(lastHandles.velTip.x, lastHandles.velTip.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        }

        // Friction status tag near block
        if (state.layers.showLabel) {
          const tagMap = {
            static: { text: '静摩擦', bg: '#fef3c7', fg: '#92400e', bd: '#fcd34d' },
            kinetic: { text: '滑动摩擦', bg: '#ffedd5', fg: '#9a3412', bd: '#fdba74' },
            impending: { text: '即将滑动!', bg: '#fee2e2', fg: '#991b1b', bd: '#fca5a5' },
            none: { text: '不受摩擦', bg: '#f1f5f9', fg: '#475569', bd: '#cbd5e1' }
          };
          const tag = tagMap[cur.frictionState] || tagMap.none;
          const lx = centerX + nx * 52;
          const ly = centerY + ny * 52;
          ctx.save();
          ctx.font = '600 10px -apple-system, BlinkMacSystemFont, sans-serif';
          const tw = ctx.measureText(tag.text).width + 12;
          ctx.fillStyle = tag.bg;
          ctx.strokeStyle = tag.bd;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(lx - tw / 2, ly - 9, tw, 18, 9);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = tag.fg;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tag.text, lx, ly);
          ctx.restore();
        }
      }

      // ============================================================
      // 5. Synchronized Charts (v-t, a-t, s-t)
      // ============================================================
      let chartLayout = { padL: 44, padR: 16, padT: 10, padB: 22, w: 300, h: 120 };

      function renderChart() {
        if (document.getElementById('chartDrawer').classList.contains('hidden')) return;
        const { w, h } = resizeCanvas(chartCanvas);
        const ctx = chartCtx;
        ctx.clearRect(0, 0, w, h);

        const padL = 46, padR = 16, padT = 10, padB = 22;
        chartLayout = { padL, padR, padT, padB, w, h };
        const plotW = Math.max(20, w - padL - padR);
        const plotH = Math.max(20, h - padT - padB);
        const key = state.layers.activeChart; // 'v' | 'a' | 's' | 'energy'
        const maxT = state.config.env.maxTime;

        if (key === 'energy') {
          const curFrame = sampleFrameAt(state.frames, state.playback.currentTime);
          if (!curFrame || !curFrame.energy) return;
          const e = curFrame.energy;
          const items = [
            { label: '动能 Ek', val: e.ek, color: '#0284c7', bg: '#e0f2fe' },
            { label: '重力势能 Ep', val: e.ep, color: '#e11d48', bg: '#ffe4e6' },
            { label: '弹性势能 Es', val: e.es || 0, color: '#0d9488', bg: '#ccfbf1' },
            { label: '摩擦生热 Q', val: e.q, color: '#d97706', bg: '#fef3c7' },
            { label: '外力做功 WF', val: e.wf, color: '#4f46e5', bg: '#e0e7ff' },
            { label: '碰撞损耗 ΔEk', val: e.loss || 0, color: '#9333ea', bg: '#f3e8ff' }
          ];
          const maxAbs = Math.max(20, ...items.map(it => Math.abs(it.val)), ...state.frames.map(fr => Math.max(fr.energy.ek, fr.energy.ep, fr.energy.es || 0, fr.energy.q, Math.abs(fr.energy.wf), fr.energy.loss || 0)));
          const barW = Math.min(68, (plotW / items.length) * 0.56);
          const zeroY = padT + plotH - 4;

          ctx.save();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(padL, zeroY); ctx.lineTo(w - padR, zeroY); ctx.stroke();

          items.forEach((it, idx) => {
            const cx = padL + ((idx + 0.5) / items.length) * plotW;
            const magH = Math.max(0, (Math.abs(it.val) / maxAbs) * (plotH - 22));
            ctx.fillStyle = it.color;
            ctx.globalAlpha = 0.88;
            ctx.beginPath();
            ctx.roundRect(cx - barW / 2, zeroY - magH, barW, magH, [4, 4, 0, 0]);
            ctx.fill();
            ctx.globalAlpha = 1;

            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(`${it.val.toFixed(1)} J`, cx, zeroY - magH - 4);

            ctx.fillStyle = '#475569';
            ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textBaseline = 'top';
            ctx.fillText(it.label, cx, zeroY + 5);
          });

          // Mechanical energy note top-right
          const em = e.ek + e.ep + (e.es || 0);
          ctx.fillStyle = '#64748b';
          ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'top';
          ctx.fillText(`总机械能 = ${em.toFixed(1)} J`, w - padR, padT);
          ctx.restore();
          return;
        }

        const allVals = [];
        const keyB = key === 's' ? 'sB' : key === 'v' ? 'vB' : 'aB';
        for (const fr of state.frames) {
          allVals.push(fr[key]);
          if (state.config.collision?.enabled && fr[keyB] !== null) allVals.push(fr[keyB]);
        }
        if (state.refFrames) {
          for (const fr of state.refFrames) allVals.push(fr[key]);
        }
        allVals.push(0);
        let minY = Math.min(...allVals);
        let maxY = Math.max(...allVals);
        if (Math.abs(maxY - minY) < 1) {
          maxY += 1; minY -= 1;
        } else {
          const pad = (maxY - minY) * 0.14;
          maxY += pad; minY -= pad;
        }

        const xOf = (t) => padL + (t / maxT) * plotW;
        const yOf = (val) => padT + ((maxY - val) / (maxY - minY)) * plotH;

        // Horizontal grid & Y labels
        ctx.save();
        ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const ticks = 3;
        for (let i = 0; i <= ticks; i++) {
          const val = minY + (i / ticks) * (maxY - minY);
          const py = yOf(val);
          ctx.strokeStyle = '#f1f5f9';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(w - padR, py); ctx.stroke();
          ctx.fillStyle = '#64748b';
          ctx.fillText(val.toFixed(1), padL - 6, py);
        }

        // Zero line
        if (minY <= 0 && maxY >= 0) {
          const y0 = yOf(0);
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(padL, y0); ctx.lineTo(w - padR, y0); ctx.stroke();
        }

        // X axis labels
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#64748b';
        const xTicks = Math.min(10, Math.max(4, Math.floor(maxT)));
        for (let i = 0; i <= xTicks; i++) {
          const tt = (i / xTicks) * maxT;
          ctx.fillText(`${tt.toFixed(0)}s`, xOf(tt), h - padB + 5);
        }

        // Co-speed line on v-t chart when conveyor belt is active
        if (key === 'v') {
          const activeBelt = state.config.segments.find(sg => Math.abs(sg.beltSpeed || 0) > 0.01);
          if (activeBelt) {
            const vb = activeBelt.beltSpeed;
            if (vb >= minY && vb <= maxY) {
              const yb = yOf(vb);
              ctx.save();
              ctx.strokeStyle = '#0891b2';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([5, 4]);
              ctx.beginPath(); ctx.moveTo(padL, yb); ctx.lineTo(w - padR, yb); ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = '#0e7490';
              ctx.font = '600 10px -apple-system, BlinkMacSystemFont, sans-serif';
              ctx.textAlign = 'right';
              ctx.textBaseline = 'bottom';
              ctx.fillText(`共速线 vᵦ=${vb.toFixed(1)}`, w - padR - 2, yb - 2);
              ctx.restore();
            }
          }
        }

        // Reference curve (dashed gray)
        if (state.refFrames && state.refFrames.length > 1) {
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          state.refFrames.forEach((fr, idx) => {
            const px = xOf(Math.min(maxT, fr.t));
            const py = yOf(fr[key]);
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Active curve
        const colorMap = { v: '#0284c7', a: '#4f46e5', s: '#0f172a' };
        ctx.strokeStyle = colorMap[key];
        ctx.lineWidth = 2;
        ctx.beginPath();
        state.frames.forEach((fr, idx) => {
          const px = xOf(fr.t);
          const py = yOf(fr[key]);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Block B curve (purple) & collision markers
        if (state.config.collision?.enabled) {
          const kb = key === 's' ? 'sB' : key === 'v' ? 'vB' : 'aB';
          ctx.strokeStyle = '#7c3aed';
          ctx.lineWidth = 2;
          ctx.beginPath();
          state.frames.forEach((fr, idx) => {
            if (fr[kb] === null) return;
            const px = xOf(fr.t), py = yOf(fr[kb]);
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();

          for (const ev of state.collisionEvents) {
            const ex = xOf(ev.t);
            ctx.save();
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([3, 3]);
            ctx.beginPath(); ctx.moveTo(ex, padT); ctx.lineTo(ex, h - padB); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#b45309';
            ctx.font = '600 9px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`碰 ${ev.t.toFixed(2)}s`, ex, padT + 8);
            ctx.restore();
          }
        }

        // Playhead cursor
        const curT = state.playback.currentTime;
        const cx = xOf(curT);
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, padT); ctx.lineTo(cx, h - padB); ctx.stroke();

        const curFrame = sampleFrameAt(state.frames, curT);
        if (curFrame) {
          const cy = yOf(curFrame[key]);
          ctx.fillStyle = '#e11d48';
          ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(cx, cy, 1.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // ============================================================
      // 6. UI Sync & Event Wiring
      // ============================================================
      const el = (id) => document.getElementById(id);

      function showToast(msg) {
        const toast = el('toast');
        toast.textContent = msg;
        toast.classList.remove('opacity-0');
        toast.classList.add('opacity-100');
        clearTimeout(showToast._timer);
        showToast._timer = setTimeout(() => {
          toast.classList.remove('opacity-100');
          toast.classList.add('opacity-0');
        }, 1800);
      }

      function updateReadouts() {
        const cur = sampleFrameAt(state.frames, state.playback.currentTime);
        if (!cur) return;
        el('timeReadout').textContent = `t = ${cur.t.toFixed(2)}s`;
        el('timeScrubber').max = state.config.env.maxTime;
        el('timeScrubber').value = cur.t;
        el('maxTimeReadout').textContent = `${state.config.env.maxTime.toFixed(1)}s`;

        el('roS').textContent = `${cur.s.toFixed(2)} m`;
        el('roV').textContent = `${cur.v.toFixed(2)} m/s`;
        el('roA').textContent = `${cur.a.toFixed(2)} m/s²`;
        el('roN').textContent = `${cur.forces.N.toFixed(2)} N`;
        el('roF').textContent = `${cur.forces.f.toFixed(2)} N`;
        el('roFnet').textContent = `${cur.forces.Fnet.toFixed(2)} N`;

        el('liftWarning').classList.toggle('hidden', !cur.isLifted);
        const colOn = !!state.config.collision?.enabled;
        el('momentumStrip').classList.toggle('hidden', !colOn);
        if (colOn && cur.momentum) {
          el('roPA').textContent = cur.momentum.pA.toFixed(1);
          el('roPB').textContent = cur.momentum.pB.toFixed(1);
          el('roPTotal').textContent = cur.momentum.pTotal.toFixed(1);
        }
        const spCur = cur.spring || { dx: 0 };
        const spC = ensureSpring(state.config);
        if (spC.enabled) {
          el('roDx').textContent = `${spCur.dx.toFixed(2)} m`;
          el('roFk').textContent = `${(spCur.dx * spC.k).toFixed(1)} N`;
        }
        const sumEl = el('keyMomentSummary');
        if (state.collisionEvents.length > 0) {
          const ev = state.collisionEvents[0];
          sumEl.textContent = `首碰 t=${ev.t.toFixed(2)}s · vA'=${ev.vA1.toFixed(1)} · vB'=${ev.vB1.toFixed(1)} · ΔEk=${ev.deltaEk.toFixed(1)}J`;
          sumEl.classList.remove('hidden');
        } else if (spC.enabled && state.springMax.dx > 0.02) {
          sumEl.textContent = `最大压缩 Δx=${state.springMax.dx.toFixed(2)}m (t=${state.springMax.t.toFixed(2)}s)`;
          sumEl.classList.remove('hidden');
        } else {
          sumEl.classList.add('hidden');
        }

        const seg = state.config.segments[cur.segmentIndex] || state.config.segments[0];
        el('segmentBadge').textContent = seg.type === 'incline'
          ? `斜面段 θ=${seg.angleDeg}° · μ=${seg.muK.toFixed(2)}`
          : `水平段 · μ=${seg.muK.toFixed(2)}`;

        const stateText = cur.isSync ? '已共速' : (Math.abs(cur.v) < 1e-3 ? (Math.abs(cur.a) > 1e-3 ? '将起动' : '静止') : (cur.v > 0 ? '正方向运动' : '反方向运动'));
        const fricText = { static: '静摩擦', kinetic: '滑动摩擦', impending: '即将滑动', none: '不受摩擦' }[cur.frictionState];
        const badge = el('statusBadge');
        badge.textContent = `${stateText} · ${fricText}`;
        badge.className = 'text-xs font-semibold px-2.5 py-1 rounded-full border shadow-sm backdrop-blur ' +
          (cur.frictionState === 'impending'
            ? 'bg-rose-50/95 border-rose-300 text-rose-700'
            : cur.frictionState === 'kinetic'
              ? 'bg-amber-50/95 border-amber-300 text-amber-800'
              : 'bg-white/95 border-slate-200 text-slate-700');
      }

      function syncInputsFromConfig() {
        const cfg = state.config;
        const seg1 = cfg.segments[0];
        const seg2 = cfg.segments[1];
        const totalLen = getTotalLength(cfg);

        el('trackMode').value = cfg.trackMode;
        el('seg1Title').textContent = seg1.type === 'incline' ? '斜面段参数' : '水平段参数';
        el('angleWrap').classList.toggle('hidden', seg1.type !== 'incline');
        el('seg2Controls').classList.toggle('hidden', cfg.segments.length < 2);

        const setPair = (rngId, numId, val) => {
          el(rngId).value = val;
          el(numId).value = val;
        };

        setPair('rngAngle', 'numAngle', seg1.angleDeg);
        const tanVal = Math.tan(degToRad(seg1.angleDeg));
        el('muTanHint').textContent = seg1.type === 'incline' ? `tanθ = ${tanVal.toFixed(2)}` : '';

        setPair('rngLen1', 'numLen1', seg1.length);
        setPair('rngMuK1', 'numMuK1', seg1.muK);
        setPair('rngBelt1', 'numBelt1', seg1.beltSpeed || 0);

        if (seg2) {
          setPair('rngLen2', 'numLen2', seg2.length);
          setPair('rngMuK2', 'numMuK2', seg2.muK);
          setPair('rngBelt2', 'numBelt2', seg2.beltSpeed || 0);
        }

        el('chkCustomMuS').checked = cfg.customMuS;
        el('muSWrap').classList.toggle('hidden', !cfg.customMuS);
        setPair('rngMuS', 'numMuS', seg1.muS);

        el('endBoundary').value = cfg.endBoundary;

        setPair('rngMass', 'numMass', cfg.block.mass);
        el('rngS0').max = totalLen;
        el('numS0').max = totalLen;
        setPair('rngS0', 'numS0', Number(cfg.block.s0.toFixed(2)));
        setPair('rngV0', 'numV0', cfg.block.v0);

        el('forceRef').value = cfg.externalForce.relativeTo;
        setPair('rngForce', 'numForce', cfg.externalForce.magnitude);
        setPair('rngForceAngle', 'numForceAngle', cfg.externalForce.angleDeg);

        setPair('rngMaxTime', 'numMaxTime', cfg.env.maxTime);
        const col = ensureCollision(cfg);
        el('chkCollision').checked = !!col.enabled;
        el('collisionControls').classList.toggle('hidden', !col.enabled);
        el('chkAutoSlow').checked = col.autoSlow !== false;
        setPair('rngE', 'numE', col.restitution);
        setPair('rngMassB', 'numMassB', col.massB);
        el('rngSB0').max = totalLen;
        el('numSB0').max = totalLen;
        setPair('rngSB0', 'numSB0', Number(col.sB0.toFixed(2)));
        setPair('rngVB0', 'numVB0', col.vB0);
        const spSync = ensureSpring(cfg);
        el('chkSpring').checked = !!spSync.enabled;
        el('springControls').classList.toggle('hidden', !spSync.enabled);
        el('springMode').value = spSync.mode || 'end_wall';
        setPair('rngSpringK', 'numSpringK', spSync.k);
        setPair('rngSpringL0', 'numSpringL0', spSync.l0);
        document.querySelectorAll('.e-btn').forEach(b => {
          const act = Math.abs(parseFloat(b.dataset.e) - col.restitution) < 0.01;
          b.className = act
            ? 'e-btn flex-1 text-[10px] py-0.5 rounded border border-violet-300 bg-violet-100 text-violet-800 font-semibold'
            : 'e-btn flex-1 text-[10px] py-0.5 rounded border border-slate-200 bg-white text-slate-600';
        });

        // Spring module bindings
      el('chkSpring').addEventListener('change', (e) => {
        const spB = ensureSpring(state.config);
        spB.enabled = e.target.checked;
        if (spB.enabled && spB.mode === 'between_blocks') {
          ensureCollision(state.config).enabled = true;
        }
        recompute(true);
      });
      el('springMode').addEventListener('change', (e) => {
        const spB = ensureSpring(state.config);
        spB.mode = e.target.value;
        if (spB.mode === 'between_blocks') {
          ensureCollision(state.config).enabled = true;
        }
        recompute(true);
      });
      bindRangeAndNum('rngSpringK', 'numSpringK', (v) => { ensureSpring(state.config).k = Math.max(5, Math.min(200, v)); });
      bindRangeAndNum('rngSpringL0', 'numSpringL0', (v) => { ensureSpring(state.config).l0 = Math.max(1, Math.min(5, v)); });

      // Collision module bindings
      el('chkCollision').addEventListener('change', (e) => {
        const col = ensureCollision(state.config);
        col.enabled = e.target.checked;
        if (col.enabled && col.sB0 < state.config.block.s0 + CONTACT_DIST) {
          col.sB0 = Math.min(getTotalLength(state.config), state.config.block.s0 + 4);
        }
        recompute(true);
      });
      el('chkAutoSlow').addEventListener('change', (e) => {
        ensureCollision(state.config).autoSlow = e.target.checked;
      });
      bindRangeAndNum('rngE', 'numE', (v) => { ensureCollision(state.config).restitution = Math.max(0, Math.min(1, v)); });
      bindRangeAndNum('rngMassB', 'numMassB', (v) => { ensureCollision(state.config).massB = Math.max(0.5, Math.min(20, v)); });
      bindRangeAndNum('rngSB0', 'numSB0', (v) => {
        const col = ensureCollision(state.config);
        col.sB0 = Math.max(state.config.block.s0 + CONTACT_DIST, Math.min(getTotalLength(state.config), v));
      });
      bindRangeAndNum('rngVB0', 'numVB0', (v) => { ensureCollision(state.config).vB0 = Math.max(-15, Math.min(15, v)); });
      document.querySelectorAll('.e-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          ensureCollision(state.config).restitution = parseFloat(btn.dataset.e);
          state.activePreset = null;
          recompute(true);
        });
      });

      document.querySelectorAll('.g-btn').forEach(btn => {
          const active = Number(btn.dataset.g) === cfg.env.g;
          btn.className = active
            ? 'g-btn text-[11px] px-2 py-0.5 rounded border border-indigo-200 bg-indigo-50 text-indigo-700 font-semibold'
            : 'g-btn text-[11px] px-2 py-0.5 rounded border border-slate-200 bg-white text-slate-600';
        });

        document.querySelectorAll('.preset-btn').forEach(btn => {
          const active = btn.dataset.preset === state.activePreset;
          btn.className = active
            ? 'preset-btn text-xs px-2.5 py-1.5 rounded-md border border-indigo-300 bg-indigo-50 text-indigo-700 font-semibold whitespace-nowrap transition'
            : 'preset-btn text-xs px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-slate-700 whitespace-nowrap transition';
        });
      }

      function recompute(resetTime = false) {
        const totalLen = getTotalLength(state.config);
        state.config.block.s0 = Math.max(0, Math.min(totalLen, state.config.block.s0));
        state.frames = simulate(state.config);
        if (resetTime) {
          state.playback.currentTime = 0;
          state.playback.isPlaying = false;
          updatePlayButton();
        } else {
          state.playback.currentTime = Math.min(state.playback.currentTime, state.config.env.maxTime);
        }
        syncInputsFromConfig();
        updateReadouts();
        renderSim();
        renderChart();
      }

      function updatePlayButton() {
        const playing = state.playback.isPlaying;
        el('iconPlay').classList.toggle('hidden', playing);
        el('iconPause').classList.toggle('hidden', !playing);
        el('playLabel').textContent = playing ? '暂停' : '播放';
        const qpIcon = el('quickPlayIcon');
        const qpLabel = el('quickPlayLabel');
        const qpBtn = el('btnQuickPlay');
        if (qpIcon && qpLabel && qpBtn) {
          qpIcon.textContent = playing ? '⏸' : '▶';
          qpLabel.textContent = playing ? '暂停' : '开始运动';
          qpBtn.className = playing
            ? 'text-xs font-bold px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-md flex items-center gap-1.5 transition'
            : 'text-xs font-bold px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-md flex items-center gap-1.5 transition';
        }
      }

      function bindRangeAndNum(rngId, numId, onChange) {
        const apply = (raw) => {
          const val = parseFloat(raw);
          if (Number.isNaN(val)) return;
          state.activePreset = null;
          onChange(val);
          recompute(false);
        };
        el(rngId).addEventListener('input', (e) => apply(e.target.value));
        el(numId).addEventListener('change', (e) => apply(e.target.value));
      }

      // Wire Controls
      el('trackMode').addEventListener('change', (e) => {
        const mode = e.target.value;
        state.activePreset = null;
        state.config.trackMode = mode;
        const old1 = state.config.segments[0];
        if (mode === 'flat') {
          state.config.segments = [{ id: 'seg1', type: 'flat', length: old1.length, angleDeg: 0, muK: old1.muK, muS: old1.muS }];
        } else if (mode === 'incline') {
          state.config.segments = [{ id: 'seg1', type: 'incline', length: old1.length, angleDeg: old1.angleDeg > 0 ? old1.angleDeg : 30, muK: old1.muK, muS: old1.muS }];
        } else {
          state.config.segments = [
            { id: 'seg1', type: 'incline', length: Math.min(10, old1.length), angleDeg: old1.angleDeg > 0 ? old1.angleDeg : 30, muK: old1.muK, muS: old1.muS },
            { id: 'seg2', type: 'flat', length: 12, angleDeg: 0, muK: 0.25, muS: 0.25 }
          ];
        }
        recompute(true);
      });

      bindRangeAndNum('rngAngle', 'numAngle', (v) => { state.config.segments[0].angleDeg = Math.max(0, Math.min(60, v)); });
      bindRangeAndNum('rngLen1', 'numLen1', (v) => { state.config.segments[0].length = Math.max(4, Math.min(20, v)); });
      bindRangeAndNum('rngMuK1', 'numMuK1', (v) => {
        state.config.segments[0].muK = Math.max(0, Math.min(1.2, v));
        if (!state.config.customMuS) state.config.segments[0].muS = state.config.segments[0].muK;
      });
      bindRangeAndNum('rngLen2', 'numLen2', (v) => { if (state.config.segments[1]) state.config.segments[1].length = Math.max(4, Math.min(20, v)); });
      bindRangeAndNum('rngBelt1', 'numBelt1', (v) => { state.config.segments[0].beltSpeed = Math.max(-10, Math.min(10, v)); });
      bindRangeAndNum('rngBelt2', 'numBelt2', (v) => { if (state.config.segments[1]) state.config.segments[1].beltSpeed = Math.max(-10, Math.min(10, v)); });
      bindRangeAndNum('rngMuK2', 'numMuK2', (v) => {
        if (state.config.segments[1]) {
          state.config.segments[1].muK = Math.max(0, Math.min(1.2, v));
          if (!state.config.customMuS) state.config.segments[1].muS = state.config.segments[1].muK;
        }
      });

      el('chkCustomMuS').addEventListener('change', (e) => {
        state.config.customMuS = e.target.checked;
        if (!e.target.checked) {
          state.config.segments.forEach(s => { s.muS = s.muK; });
        }
        recompute(false);
      });
      bindRangeAndNum('rngMuS', 'numMuS', (v) => {
        const clamped = Math.max(0, Math.min(1.5, v));
        state.config.segments.forEach(s => { s.muS = clamped; });
      });

      el('endBoundary').addEventListener('change', (e) => {
        state.config.endBoundary = e.target.value;
        recompute(false);
      });

      bindRangeAndNum('rngMass', 'numMass', (v) => { state.config.block.mass = Math.max(0.5, Math.min(20, v)); });
      bindRangeAndNum('rngS0', 'numS0', (v) => { state.config.block.s0 = v; });
      bindRangeAndNum('rngV0', 'numV0', (v) => { state.config.block.v0 = Math.max(-15, Math.min(15, v)); });

      el('forceRef').addEventListener('change', (e) => {
        state.config.externalForce.relativeTo = e.target.value;
        recompute(false);
      });
      bindRangeAndNum('rngForce', 'numForce', (v) => { state.config.externalForce.magnitude = Math.max(0, Math.min(120, v)); });
      bindRangeAndNum('rngForceAngle', 'numForceAngle', (v) => { state.config.externalForce.angleDeg = Math.max(-90, Math.min(180, v)); });
      bindRangeAndNum('rngMaxTime', 'numMaxTime', (v) => { state.config.env.maxTime = Math.max(2, Math.min(20, v)); });

      document.querySelectorAll('.g-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.config.env.g = parseFloat(btn.dataset.g);
          recompute(false);
        });
      });

      // Layer Toggles
      const bindLayer = (id, key) => {
        el(id).addEventListener('change', (e) => {
          state.layers[key] = e.target.checked;
          renderSim();
        });
      };
      bindLayer('chkShowForces', 'showForces');
      bindLayer('chkShowDecomp', 'showDecomp');
      bindLayer('chkShowVel', 'showVel');
      bindLayer('chkShowLabel', 'showLabel');
      bindLayer('chkShowStrobe', 'showStrobe');
      el('strobeInterval').addEventListener('change', (e) => {
        state.layers.strobeInterval = parseFloat(e.target.value);
        renderSim();
      });

      // Preset buttons
      document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.preset;
          state.config = clone(PRESETS[id]);
          state.activePreset = id;
          recompute(true);
          showToast(`已载入模板：${btn.textContent}`);
        });
      });

      // Reference comparison
      el('btnLockRef').addEventListener('click', () => {
        state.refFrames = clone(state.frames);
        el('refDot').className = 'w-2 h-2 rounded-full bg-indigo-500';
        el('refBtnLabel').textContent = '更新参照';
        el('btnClearRef').classList.remove('hidden');
        el('refLegend').classList.remove('hidden');
        renderSim();
        renderChart();
        showToast('已锁定当前轨迹，调整参数即可对比差异');
      });
      el('btnClearRef').addEventListener('click', () => {
        state.refFrames = null;
        el('refDot').className = 'w-2 h-2 rounded-full bg-slate-400';
        el('refBtnLabel').textContent = '锁定参照';
        el('btnClearRef').classList.add('hidden');
        el('refLegend').classList.add('hidden');
        renderSim();
        renderChart();
      });

      // URL Share
      el('btnShare').addEventListener('click', () => {
        try {
          const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(state.config))));
          const url = `${location.href.split('#')[0]}#cfg=${encoded}`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => showToast('已复制带实验参数的分享链接')).catch(() => fallbackCopy(url));
          } else {
            fallbackCopy(url);
          }
        } catch {
          showToast('生成分享链接失败');
        }
      });
      function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); showToast('已复制带实验参数的分享链接'); }
        catch { showToast('当前环境不支持自动复制'); }
        document.body.removeChild(ta);
      }

      // Jump to parameter panel on narrow screens
      const jumpBtn = el('btnJumpParams');
      if (jumpBtn) {
        jumpBtn.addEventListener('click', () => {
          const panel = el('rightPanel');
          panel.classList.remove('hidden');
          el('btnTogglePanel').textContent = '隐藏面板';
          panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }

      // Panel & chart toggles
      el('btnTogglePanel').addEventListener('click', () => {
        const panel = el('rightPanel');
        const hidden = panel.classList.toggle('hidden');
        el('btnTogglePanel').textContent = hidden ? '显示面板' : '隐藏面板';
        renderSim();
        renderChart();
      });
      el('btnToggleChart').addEventListener('click', () => {
        const drawer = el('chartDrawer');
        const hidden = drawer.classList.toggle('hidden');
        el('btnToggleChart').textContent = hidden ? '展开图像' : '收起图像';
        renderSim();
        if (!hidden) renderChart();
      });

      document.querySelectorAll('.chart-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          state.layers.activeChart = btn.dataset.chart;
          document.querySelectorAll('.chart-tab').forEach(b => {
            const active = b === btn;
            b.className = active
              ? 'chart-tab text-xs font-semibold px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 transition'
              : 'chart-tab text-xs font-medium px-2.5 py-1 rounded bg-white text-slate-600 border border-transparent hover:bg-slate-100 transition';
          });
          renderChart();
        });
      });

      // Playback controls
      const togglePlay = () => {
        if (state.playback.currentTime >= state.config.env.maxTime - 0.01) {
          state.playback.currentTime = 0;
        }
        state.playback.isPlaying = !state.playback.isPlaying;
        updatePlayButton();
      };
      el('btnPlayPause').addEventListener('click', togglePlay);
      el('btnQuickPlay').addEventListener('click', togglePlay);
      el('btnQuickRestart').addEventListener('click', () => {
        state.playback.currentTime = 0;
        state.playback.isPlaying = true;
        updatePlayButton();
        updateReadouts();
        renderSim();
        renderChart();
      });
      el('btnResetTime').addEventListener('click', () => {
        state.playback.isPlaying = false;
        state.playback.currentTime = 0;
        updatePlayButton();
        updateReadouts();
        renderSim();
        renderChart();
      });
      el('btnStepBack').addEventListener('click', () => {
        state.playback.isPlaying = false;
        state.playback.currentTime = Math.max(0, state.playback.currentTime - 0.05);
        updatePlayButton();
        updateReadouts();
        renderSim();
        renderChart();
      });
      el('btnStepFwd').addEventListener('click', () => {
        state.playback.isPlaying = false;
        state.playback.currentTime = Math.min(state.config.env.maxTime, state.playback.currentTime + 0.05);
        updatePlayButton();
        updateReadouts();
        renderSim();
        renderChart();
      });
      el('timeScrubber').addEventListener('input', (e) => {
        state.playback.isPlaying = false;
        state.playback.currentTime = parseFloat(e.target.value);
        updatePlayButton();
        updateReadouts();
        renderSim();
        renderChart();
      });
      const applyLabSpeed = (val) => {
        const v = parseFloat(val);
        if (!Number.isNaN(v)) {
          state.playback.speed = Math.max(0.05, Math.min(5, v));
        }
      };
      el('speedSelect').addEventListener('input', (e) => applyLabSpeed(e.target.value));
      el('speedSelect').addEventListener('change', (e) => {
        applyLabSpeed(e.target.value);
        e.target.value = state.playback.speed;
      });

      // Chart Scrubbing
      let scrubbingChart = false;
      const scrubChartAt = (clientX) => {
        if (state.layers.activeChart === 'energy') return;
        const rect = chartCanvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const plotW = Math.max(1, chartLayout.w - chartLayout.padL - chartLayout.padR);
        const ratio = Math.max(0, Math.min(1, (x - chartLayout.padL) / plotW));
        state.playback.isPlaying = false;
        state.playback.currentTime = ratio * state.config.env.maxTime;
        updatePlayButton();
        updateReadouts();
        renderSim();
        renderChart();
      };
      chartCanvas.addEventListener('pointerdown', (e) => {
        scrubbingChart = true;
        chartCanvas.setPointerCapture(e.pointerId);
        scrubChartAt(e.clientX);
      });
      chartCanvas.addEventListener('pointermove', (e) => {
        if (scrubbingChart) scrubChartAt(e.clientX);
      });
      chartCanvas.addEventListener('pointerup', () => { scrubbingChart = false; });

      // Direct Canvas Dragging
      const canvasPt = (e) => {
        const rect = simCanvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };
      simCanvas.addEventListener('pointerdown', (e) => {
        const p = canvasPt(e);
        const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        if (lastHandles.inclineTop && dist(p, lastHandles.inclineTop) < 16) {
          state.drag = { type: 'inclineTop' };
        } else if (lastHandles.forceTip && dist(p, lastHandles.forceTip) < 16) {
          state.drag = { type: 'force' };
        } else if (lastHandles.velTip && dist(p, lastHandles.velTip) < 16) {
          state.drag = { type: 'vel' };
        } else if (lastHandles.block && dist(p, lastHandles.block) < 30) {
          state.drag = { type: 'block' };
          state.playback.isPlaying = false;
          state.playback.currentTime = 0;
          updatePlayButton();
        }
        if (state.drag) {
          e.preventDefault();
          simCanvas.setPointerCapture(e.pointerId);
          simCanvas.style.cursor = 'grabbing';
        }
      });

      simCanvas.addEventListener('pointermove', (e) => {
        if (!state.drag) return;
        const p = canvasPt(e);
        const geom = buildWorldGeometry(state.config);
        const rect = simCanvas.getBoundingClientRect();
        const vp = computeViewport(geom, rect.width, rect.height);
        state.activePreset = null;

        if (state.drag.type === 'block') {
          // Project pointer onto nearest point along track segments
          let bestS = state.config.block.s0;
          let bestD = Infinity;
          for (let i = 0; i < state.config.segments.length; i++) {
            const a = vp.toCanvas(geom.pts[i].x, geom.pts[i].y);
            const b = vp.toCanvas(geom.pts[i + 1].x, geom.pts[i + 1].y);
            const dx = b.x - a.x, dy = b.y - a.y;
            const len2 = dx * dx + dy * dy;
            if (len2 < 1e-6) continue;
            const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
            const px = a.x + u * dx, py = a.y + u * dy;
            const d = Math.hypot(p.x - px, p.y - py);
            if (d < bestD) {
              bestD = d;
              bestS = geom.pts[i].s + u * state.config.segments[i].length;
            }
          }
          state.config.block.s0 = Number(bestS.toFixed(2));
          recompute(true);
        } else if (state.drag.type === 'inclineTop') {
          const pPivot = vp.toCanvas(geom.pts[1].x, geom.pts[1].y);
          const dx = pPivot.x - p.x;
          const dy = pPivot.y - p.y;
          if (dx > 10) {
            const deg = Math.round(Math.max(0, Math.min(60, (Math.atan2(dy, dx) * 180) / Math.PI)));
            state.config.segments[0].angleDeg = deg;
            recompute(false);
          }
        } else if (state.drag.type === 'force' && lastHandles.block) {
          const maxFRef = Math.max(20, state.config.block.mass * state.config.env.g, state.config.externalForce.magnitude);
          const forceScale = 70 / maxFRef;
          const dx = p.x - lastHandles.block.x;
          const dy = p.y - lastHandles.block.y;
          const mag = Math.min(120, Math.round(Math.hypot(dx, dy) / forceScale));
          const thetaDeg = state.config.segments[0].type === 'incline' ? state.config.segments[0].angleDeg : 0;
          const worldAngle = (Math.atan2(-dy, dx) * 180) / Math.PI;
          const relAngle = state.config.externalForce.relativeTo === 'track'
            ? Math.round(worldAngle + thetaDeg)
            : Math.round(worldAngle);
          state.config.externalForce.magnitude = mag;
          state.config.externalForce.angleDeg = Math.max(-90, Math.min(180, relAngle));
          recompute(false);
        } else if (state.drag.type === 'vel' && lastHandles.block) {
          const cur = sampleFrameAt(state.frames, 0);
          const wPos = sToWorld(geom, cur.s);
          const tx = Math.cos(wPos.theta), ty = Math.sin(wPos.theta);
          const dx = p.x - lastHandles.block.x;
          const dy = p.y - lastHandles.block.y;
          const proj = (dx * tx + dy * ty) / 12;
          state.config.block.v0 = Math.max(-15, Math.min(15, Math.round(proj * 2) / 2));
          recompute(true);
        }
      });

      const endDrag = () => {
        state.drag = null;
        simCanvas.style.cursor = 'grab';
      };
      simCanvas.addEventListener('pointerup', endDrag);
      simCanvas.addEventListener('pointercancel', endDrag);

      // Load config from URL hash if present
      function tryLoadFromHash() {
        const hash = location.hash || '';
        const match = hash.match(/cfg=([^&]+)/);
        if (!match) return;
        try {
          const parsed = JSON.parse(decodeURIComponent(escape(atob(match[1]))));
          if (parsed && parsed.segments && parsed.block && parsed.env) {
            state.config = parsed;
            state.activePreset = null;
            showToast('已从分享链接载入实验');
          }
        } catch {
          // ignore invalid hash
        }
      }

      // Animation Loop
      let lastTs = null;
      let rafId = null;
      let tick = function(ts) {
        if (lastTs === null) lastTs = ts;
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;

        if (state.playback.isPlaying) {
          let effSpeed = state.playback.speed;
          if (state.config.collision?.enabled && state.config.collision.autoSlow !== false) {
            const nearColl = state.collisionEvents.some(ev => state.playback.currentTime >= ev.t - 0.28 && state.playback.currentTime <= ev.t + 0.18);
            if (nearColl) effSpeed = Math.min(effSpeed, 0.25);
          }
          state.playback.currentTime += dt * effSpeed;
          if (state.playback.currentTime >= state.config.env.maxTime) {
            state.playback.currentTime = state.config.env.maxTime;
            state.playback.isPlaying = false;
            updatePlayButton();
          }
          updateReadouts();
          renderSim();
          renderChart();
        }
        rafId = requestAnimationFrame(tick);
      }

      document.querySelectorAll('[data-btpl]').forEach(btn => {
        btn.addEventListener('click', () => loadBrainTemplate(btn.dataset.btpl));
      });
      el('btnBrainShare').addEventListener('click', async () => {
        const hash = encodeBrainHash();
        const url = location.href.split('#')[0] + hash;
        try { history.replaceState(null, '', hash); } catch (e) {}
        try {
          await navigator.clipboard.writeText(url);
          showToast('已复制脑洞场景分享链接');
        } catch (e) {
          showToast('已写入地址栏，直接复制网址即可分享');
        }
      });
      el('chkBrainSmooth').addEventListener('change', (e) => {
        brainState.smoothTrack = e.target.checked;
      });
      el('chkBrainAutoPause').addEventListener('change', (e) => {
        brainState.autoPause = e.target.checked;
      });
      el('btnBrainToggleChart').addEventListener('click', () => {
        brainState.chartOpen = !brainState.chartOpen;
        el('brainChartWrap').classList.toggle('hidden', !brainState.chartOpen);
        el('brainChartArrow').textContent = brainState.chartOpen ? '收起 ▴' : '展开 ▾';
        renderBrainChart();
      });
      if (el('btnBrainClearGhost')) {
        el('btnBrainClearGhost').addEventListener('click', () => {
          brainState.prevTrails = {};
          el('btnBrainClearGhost').classList.add('hidden');
          renderBrain();
        });
      }
      el('chkBrainForces').addEventListener('change', (e) => {
        brainState.showForces = e.target.checked;
        renderBrain();
      });

      window.addEventListener('resize', () => {
        renderSim();
        renderChart();
      });

      // ============================================================
      // 7. Home Hub & Multi-View Navigation (普通模式分区 + 脑洞模式框架)
      // ============================================================
      const CATEGORIES = [
        {
          id: 'mechanics',
          title: '力学基础',
          badge: '4 个模型',
          color: 'indigo',
          desc: '水平面、斜面、折线轨道、斜拉受力分解与静/动摩擦临界',
          items: [
            { id: 'flat_push', label: '水平推木块' },
            { id: 'incline_critical', label: '斜面静止临界' },
            { id: 'incline_to_flat', label: '斜面滑上水平面' },
            { id: 'angled_pull', label: '斜拉改变摩擦力' }
          ]
        },
        {
          id: 'conveyor',
          title: '传送带模型',
          badge: '2 个模型',
          color: 'cyan',
          desc: '水平/倾斜传送带，动态共速线与摩擦力反向突变',
          items: [
            { id: 'belt_flat', label: '水平传送带' },
            { id: 'belt_incline', label: '倾斜传送带' }
          ]
        },
        {
          id: 'collision',
          title: '碰撞与动量',
          badge: '2 个模型',
          color: 'violet',
          desc: '恢复系数 e、动量守恒对照、撞前自动慢放与能量损耗',
          items: [
            { id: 'elastic_swap', label: '弹性碰撞换速' },
            { id: 'inelastic_stick', label: '非弹性粘连' }
          ]
        },
        {
          id: 'spring',
          title: '弹簧与能量',
          badge: '2 个模型',
          color: 'teal',
          desc: '端面弹簧缓冲反弹、A–B 双块软碰撞与弹性势能转化',
          items: [
            { id: 'spring_wall', label: '弹簧缓冲反弹' },
            { id: 'spring_blocks', label: '双块弹簧软碰' }
          ]
        }
      ];

      function findCategoryOfPreset(presetId) {
        return CATEGORIES.find(cat => cat.items.some(it => it.id === presetId)) || CATEGORIES[0];
      }

      function showView(name) {
        el('viewHome').classList.toggle('hidden', name !== 'home');
        el('viewBrain').classList.toggle('hidden', name !== 'brain');
        el('viewLab').classList.toggle('hidden', name !== 'lab');
        el('viewExtraLab').classList.toggle('hidden', name !== 'extra');
        if (name !== 'lab') {
          state.playback.isPlaying = false;
          updatePlayButton();
        } else {
          renderSim();
          renderChart();
        }
        if (name === 'extra') {
          extraState.playing = true;
          updateExtraPlayUI();
          renderExtra();
        }
        if (name === 'brain') {
          brainState.playing = false;
          updateBrainPlayUI();
          updateBrainLint();
          renderBrain();
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      }

      function renderCategoryBar(cat) {
        el('labCategorySubtitle').textContent = `普通模式 · ${cat.title}`;
        document.querySelectorAll('.preset-btn').forEach(btn => {
          const inCat = cat.items.some(it => it.id === btn.dataset.preset);
          btn.classList.toggle('hidden', !inCat);
        });
      }

      function enterPreset(presetId) {
        const cat = findCategoryOfPreset(presetId);
        state.config = clone(PRESETS[presetId]);
        state.activePreset = presetId;
        renderCategoryBar(cat);
        showView('lab');
        recompute(true);
        const item = cat.items.find(it => it.id === presetId);
        if (item) showToast(`已进入：${cat.title} · ${item.label}`);
      }

      function renderHomeGrid() {
        const grid = el('normalModeGrid');
        const colorMap = {
          indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
          cyan: 'bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100',
          violet: 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100',
          teal: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100'
        };
        grid.innerHTML = CATEGORIES.map(cat => `
          <div class="rounded-xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col gap-3 hover:border-slate-300 transition">
            <div>
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-sm font-bold text-slate-900">${cat.title}</h3>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-500">${cat.badge}</span>
              </div>
              <p class="text-xs text-slate-500 mt-1 leading-relaxed">${cat.desc}</p>
            </div>
            <div class="flex flex-wrap gap-1.5 mt-auto">
              ${cat.items.map(it => `
                <button type="button" data-enter-preset="${it.id}" class="text-xs font-medium px-2.5 py-1.5 rounded-lg border transition ${colorMap[cat.color]}">${it.label}</button>
              `).join('')}
            </div>
          </div>
        `).join('');

        grid.querySelectorAll('[data-enter-preset]').forEach(btn => {
          btn.addEventListener('click', () => enterPreset(btn.dataset.enterPreset));
        });
      }

      el('btnQuickEnterLast').addEventListener('click', () => {
        const cat = findCategoryOfPreset(state.activePreset || 'incline_to_flat');
        renderCategoryBar(cat);
        showView('lab');
        recompute(false);
      });
      el('btnEnterBrain').addEventListener('click', () => showView('brain'));
      el('btnLabBackHome').addEventListener('click', () => showView('home'));
      el('btnBrainBackHome').addEventListener('click', () => showView('home'));
      el('btnBrainToNormal').addEventListener('click', () => {
        const cat = findCategoryOfPreset(state.activePreset || 'incline_to_flat');
        renderCategoryBar(cat);
        showView('lab');
        recompute(false);
      });




      // ============================================================
      // 8. Extended Subject Modules (天体运动 / 电磁场 / 光学与波)
      // ============================================================
      const EXTRA_CATEGORIES = [
        {
          id: 'astro',
          title: '天体运动',
          icon: '🪐',
          bg: 'bg-sky-600',
          btnCls: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
          tabActive: 'bg-sky-50 text-sky-700 border-sky-300 font-semibold',
          desc: '开普勒椭圆轨道、霍曼变轨加速、双星绕质心圆周运动',
          models: ['orbit_kepler', 'orbit_transfer', 'orbit_binary']
        },
        {
          id: 'em',
          title: '电磁场',
          icon: '🧲',
          bg: 'bg-rose-600',
          btnCls: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
          tabActive: 'bg-rose-50 text-rose-700 border-rose-300 font-semibold',
          desc: '匀强电场偏转、有界磁场（含动态圆：放缩/旋转圆）、速度选择器',
          models: ['em_efield_deflect', 'em_bfield_circle', 'em_velocity_selector']
        },
        {
          id: 'optics',
          title: '光学与波',
          icon: '🌈',
          bg: 'bg-amber-600',
          btnCls: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
          tabActive: 'bg-amber-50 text-amber-800 border-amber-300 font-semibold',
          desc: '折射定律与全反射临界角、三棱镜色散偏向角、双源波干涉条纹',
          models: ['opt_snell', 'opt_prism', 'opt_wave_interfere']
        },
        {
          id: 'emi',
          title: '电磁感应',
          icon: '⚡',
          bg: 'bg-teal-600',
          btnCls: 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100',
          tabActive: 'bg-teal-50 text-teal-800 border-teal-300 font-semibold',
          desc: '单杆切割收尾速度、双杆动量守恒共速、线框进出磁场感应电流反转',
          models: ['emi_single_rod', 'emi_double_rod', 'emi_frame']
        },
        {
          id: 'plank',
          title: '板块模型',
          icon: '🧱',
          bg: 'bg-violet-600',
          btnCls: 'bg-violet-50 text-violet-800 border-violet-200 hover:bg-violet-100',
          tabActive: 'bg-violet-50 text-violet-800 border-violet-300 font-semibold',
          desc: '滑块与长木板双体相对滑动、共速临界判定、滑出检测与摩擦生热',
          models: ['mech_plank']
        }
      ];

      const EXTRA_MODELS = {
        orbit_kepler: {
          cat: 'astro', title: '椭圆轨道（开普勒）',
          formula: '<b>v<sub>p</sub> = √(GM/r<sub>p</sub>)</b> 时为正圆轨道；<b>v<sub>p</sub> &gt; v<sub>圆</sub></b> 时进入椭圆轨道，满足 <b>r<sub>p</sub>v<sub>p</sub> = r<sub>a</sub>v<sub>a</sub></b>（开普勒第二定律：等时扫过等面积）。',
          defaults: { gm: 400, rp: 1.5, vp: 19.5 },
          controls: [
            { key: 'gm', label: '引力常数 GM', min: 150, max: 700, step: 10 },
            { key: 'rp', label: '近地点距 rₚ', min: 0.8, max: 3.0, step: 0.1 },
            { key: 'vp', label: '近地点速度 vₚ', min: 8, max: 30, step: 0.5 }
          ]
        },
        orbit_transfer: {
          cat: 'astro', title: '卫星变轨（霍曼转移）',
          formula: '从内圆 <b>r₁</b> 升轨到外圆 <b>r₂</b> 需两次同向点火：近地点加速 <b>Δv₁ = v<sub>t,p</sub> − v₁</b>，远地点再加速 <b>Δv₂ = v₂ − v<sub>t,a</sub></b>，转移时长 <b>t = π√(a<sub>t</sub>³/GM)</b>。',
          defaults: { gm: 400, r1: 1.2, r2: 3.2 },
          controls: [
            { key: 'gm', label: '引力常数 GM', min: 150, max: 700, step: 10 },
            { key: 'r1', label: '内圆半径 r₁', min: 0.8, max: 2.2, step: 0.1 },
            { key: 'r2', label: '外圆半径 r₂', min: 2.4, max: 4.5, step: 0.1 }
          ]
        },
        orbit_binary: {
          cat: 'astro', title: '双星系统',
          formula: '双星绕共同质心做同角速度圆周运动：<b>m₁r₁ = m₂r₂</b>（质量大者半径小），间距 <b>L = r₁ + r₂</b>，角速度 <b>ω = √(G(m₁+m₂)/L³)</b>。',
          defaults: { m1: 6, m2: 2, L: 4.0 },
          controls: [
            { key: 'm1', label: '恒星 A 质量 m₁', min: 1, max: 12, step: 0.5 },
            { key: 'm2', label: '恒星 B 质量 m₂', min: 1, max: 12, step: 0.5 },
            { key: 'L', label: '双星间距 L', min: 2.0, max: 6.0, step: 0.2 }
          ]
        },
        em_efield_deflect: {
          cat: 'em', title: '匀强电场偏转',
          formula: '粒子水平射入板间做类平抛：<b>y = qUL² / (2mdv₀²)</b>，偏转角正切 <b>tanθ = qUL / (mdv₀²)</b>；飞出后反向延长线必交于<b>板长中点 (L/2, 0)</b>。',
          defaults: { U: 120, d: 2.0, L: 4.0, v0: 6.0, qm: 1.0 },
          controls: [
            { key: 'U', label: '极板电压 U (V)', min: 0, max: 300, step: 5 },
            { key: 'd', label: '极板间距 d (m)', min: 1.0, max: 4.0, step: 0.1 },
            { key: 'L', label: '极板长度 L (m)', min: 2.0, max: 6.0, step: 0.2 },
            { key: 'v0', label: '初速度 v₀ (m/s)', min: 2.5, max: 12, step: 0.5 },
            { key: 'qm', label: '比荷 q/m (C/kg)', min: 0.2, max: 2.0, step: 0.1 }
          ]
        },
        em_bfield_circle: {
          cat: 'em', title: '匀强磁场圆周',
          formula: '洛伦兹力提供向心力：半径 <b>R = mv₀ / (qB)</b>，周期 <b>T = 2πm / (qB)</b>（与速度无关！）。<b>图中示意负电荷 (q &lt; 0)</b>，× 磁场中向右入射向下顺时针偏转；若 <b>R &lt; W</b>，粒子将从左边界原速率反向穿出。',
          defaults: { B: 1.2, v0: 4.0, qm: 1.0, W: 5.0, incDeg: 0, dynMode: 0 },
          controls: [
            { key: 'B', label: '磁感应强度 B (T)', min: 0.3, max: 3.0, step: 0.1 },
            { key: 'v0', label: '初速度 v₀ (m/s)', min: 1.0, max: 9.0, step: 0.2 },
            { key: 'qm', label: '比荷 q/m (C/kg)', min: 0.4, max: 2.5, step: 0.1 },
            { key: 'W', label: '磁场宽度 W (m)', min: 1.5, max: 8.0, step: 0.2 },
            { key: 'incDeg', label: '入射偏角 θ (°)', min: -40, max: 40, step: 5 },
            { key: 'dynMode', label: '动态圆 (0关/1放缩/2旋转)', min: 0, max: 2, step: 1 }
          ]
        },
        em_velocity_selector: {
          cat: 'em', title: '速度选择器',
          formula: '正交电磁场中仅当电场力与洛伦兹力平衡 <b>qE = qv₀B</b>，即 <b>v₀ = v<sub>c</sub> = E/B</b> 时粒子沿中心直线匀速穿过；否则向受力大的一侧偏转。',
          defaults: { E: 6.0, B: 1.2, v0: 5.0, qm: 1.0 },
          controls: [
            { key: 'E', label: '电场强度 E (V/m)', min: 1, max: 12, step: 0.5 },
            { key: 'B', label: '磁感应强度 B (T)', min: 0.4, max: 3.0, step: 0.1 },
            { key: 'v0', label: '粒子速度 v₀ (m/s)', min: 1.0, max: 10.0, step: 0.2 },
            { key: 'qm', label: '比荷 q/m (C/kg)', min: 0.4, max: 2.0, step: 0.1 }
          ]
        },
        opt_snell: {
          cat: 'optics', title: '折射与全反射',
          formula: '折射定律：<b>n₁sinθ₁ = n₂sinθ₂</b>。当光从光密射入光疏（<b>n₁ &gt; n₂</b>）且 <b>θ₁ ≥ C = arcsin(n₂/n₁)</b> 时发生<b>全反射</b>，折射光线消失。',
          defaults: { n1: 1.5, n2: 1.0, theta1: 35 },
          controls: [
            { key: 'n1', label: '入射介质折射率 n₁', min: 1.0, max: 2.4, step: 0.05 },
            { key: 'n2', label: '折射介质折射率 n₂', min: 1.0, max: 2.4, step: 0.05 },
            { key: 'theta1', label: '入射角 θ₁ (°)', min: 0, max: 85, step: 1 }
          ]
        },
        opt_prism: {
          cat: 'optics', title: '三棱镜色散',
          formula: '紫光折射率大于红光（<b>n<sub>紫</sub> &gt; n<sub>红</sub></b>），通过棱镜后紫光向底边偏折更明显；两次折射产生总偏向角 <b>δ = i₁ + i₂ − A</b>。',
          defaults: { A: 60, nBase: 1.50, incDeg: 45, dispersion: 0.08 },
          controls: [
            { key: 'A', label: '棱镜顶角 A (°)', min: 30, max: 80, step: 1 },
            { key: 'nBase', label: '中心折射率 n', min: 1.2, max: 1.9, step: 0.02 },
            { key: 'incDeg', label: '入射角 i₁ (°)', min: 15, max: 80, step: 1 },
            { key: 'dispersion', label: '色散强弱 Δn', min: 0, max: 0.2, step: 0.01 }
          ]
        },
        opt_wave_interfere: {
          cat: 'optics', title: '机械波干涉',
          formula: '两相干波源在同相位时，到两波源波程差 <b>|r₁ − r₂| = kλ</b> 的点为<b>振动加强点</b>；<b>|r₁ − r₂| = (k + ½)λ</b> 的点为<b>振动减弱点</b>。',
          defaults: { d: 3.6, lambda: 1.2, phaseDeg: 0 },
          controls: [
            { key: 'd', label: '波源间距 d (m)', min: 1.2, max: 7.0, step: 0.2 },
            { key: 'lambda', label: '波长 λ (m)', min: 0.6, max: 2.5, step: 0.1 },
            { key: 'phaseDeg', label: '相位差 Δφ (°)', min: 0, max: 180, step: 15 }
          ]
        },
        emi_single_rod: {
          cat: 'emi', title: '单杆切割磁感线',
          formula: '电动势 <b>E = BLv</b>，电流 <b>I = E/(R+r)</b>，安培力 <b>F<sub>安</sub> = B²L²v/(R+r)</b>；恒力 <b>F</b> 拉动时最终达到收尾速度 <b>v<sub>m</sub> = F(R+r)/(B²L²)</b>。',
          defaults: { B: 1.5, L: 1.2, R: 2.0, r: 0.5, m: 1.0, F: 6.0, v0: 0.0 },
          controls: [
            { key: 'B', label: '磁感应强度 B (T)', min: 0.5, max: 3.0, step: 0.1 },
            { key: 'L', label: '杆长 L (m)', min: 0.6, max: 2.0, step: 0.1 },
            { key: 'R', label: '定值电阻 R (Ω)', min: 0.5, max: 6.0, step: 0.5 },
            { key: 'r', label: '杆电阻 r (Ω)', min: 0.0, max: 2.0, step: 0.1 },
            { key: 'm', label: '杆质量 m (kg)', min: 0.4, max: 4.0, step: 0.2 },
            { key: 'F', label: '外拉力 F (N)', min: 0.0, max: 12.0, step: 0.5 },
            { key: 'v0', label: '初速度 v₀ (m/s)', min: 0.0, max: 8.0, step: 0.5 }
          ]
        },
        emi_double_rod: {
          cat: 'emi', title: '双杆切割（动量守恒）',
          formula: '两杆等大反向受安培力，系统外力为零故动量守恒：最终共速 <b>v<sub>共</sub> = m₁v₀/(m₁+m₂)</b>，回路总焦耳热 <b>Q = ΔE<sub>k</sub> = ½·m₁m₂/(m₁+m₂)·v₀²</b>。',
          defaults: { B: 1.5, L: 1.2, Rsum: 2.0, m1: 1.0, m2: 2.0, v0: 6.0 },
          controls: [
            { key: 'B', label: '磁感应强度 B (T)', min: 0.5, max: 3.0, step: 0.1 },
            { key: 'L', label: '轨道间距 L (m)', min: 0.6, max: 2.0, step: 0.1 },
            { key: 'Rsum', label: '回路总阻 R<sub>总</sub> (Ω)', min: 0.5, max: 6.0, step: 0.5 },
            { key: 'm1', label: '杆1 质量 m₁ (kg)', min: 0.5, max: 4.0, step: 0.5 },
            { key: 'm2', label: '杆2 质量 m₂ (kg)', min: 0.5, max: 4.0, step: 0.5 },
            { key: 'v0', label: '杆1 初速 v₀ (m/s)', min: 2.0, max: 10.0, step: 0.5 }
          ]
        },
        emi_frame: {
          cat: 'emi', title: '线框进出磁场',
          formula: '<b>进入</b>磁场时磁通量增加（逆时针电流）；<b>完全在磁场内</b>时 Φ 不变，<b>E = I = F<sub>安</sub> = 0</b> 匀速运动；<b>穿出</b>时磁通量减小（顺时针电流），再次减速。',
          defaults: { B: 1.6, L: 1.2, R: 1.5, m: 0.8, v0: 6.0, D: 3.4 },
          controls: [
            { key: 'B', label: '磁感应强度 B (T)', min: 0.5, max: 3.0, step: 0.1 },
            { key: 'L', label: '线框边长 L (m)', min: 0.8, max: 2.0, step: 0.1 },
            { key: 'R', label: '线框电阻 R (Ω)', min: 0.5, max: 5.0, step: 0.5 },
            { key: 'm', label: '线框质量 m (kg)', min: 0.4, max: 3.0, step: 0.2 },
            { key: 'v0', label: '初速度 v₀ (m/s)', min: 2.0, max: 10.0, step: 0.5 },
            { key: 'D', label: '磁场宽度 D (m)', min: 2.0, max: 5.0, step: 0.2 }
          ]
        },
        mech_plank: {
          cat: 'plank', title: '滑块—长木板',
          formula: '相对滑动时滑块受向后摩擦 <b>f₁ = μ₁m₁g</b>，木板受向前反作用力 <b>f₁′</b> 与地面摩擦 <b>f₂ = μ₂(m₁+m₂)g</b>；共速时刻满足 <b>v₁ = v₂</b>，摩擦热 <b>Q₁ = μ₁m₁g·Δs</b>。',
          defaults: { m1: 1.0, m2: 2.0, mu1: 0.35, mu2: 0.05, v0: 6.0, L: 4.5 },
          controls: [
            { key: 'm1', label: '滑块质量 m₁ (kg)', min: 0.5, max: 4.0, step: 0.5 },
            { key: 'm2', label: '木板质量 m₂ (kg)', min: 1.0, max: 6.0, step: 0.5 },
            { key: 'mu1', label: '块板摩擦 μ₁', min: 0.1, max: 0.8, step: 0.05 },
            { key: 'mu2', label: '板地摩擦 μ₂', min: 0.0, max: 0.4, step: 0.05 },
            { key: 'v0', label: '滑块初速 v₀ (m/s)', min: 2.0, max: 10.0, step: 0.5 },
            { key: 'L', label: '木板长度 L (m)', min: 2.0, max: 8.0, step: 0.5 }
          ]
        }
      };

      const extraState = {
        modelId: 'orbit_kepler',
        params: {},
        playing: true,
        speed: 0.5,
        t: 0,
        lastTs: null,
        orbitCache: null,
        showVectors: true,
        autoPause: false,
        lastCritTag: null
      };

      const extraCanvas = document.getElementById('extraCanvas');
      const extraCtx = extraCanvas.getContext('2d');
      const waveOffscreen = document.createElement('canvas');
      waveOffscreen.width = 160;
      waveOffscreen.height = 100;
      const waveOffCtx = waveOffscreen.getContext('2d');

      function updateExtraPlayUI() {
        el('extraPlayIcon').textContent = extraState.playing ? '⏸' : '▶';
        el('extraPlayLabel').textContent = extraState.playing ? '暂停' : '开始演示';
        el('btnExtraPlay').className = extraState.playing
          ? 'text-xs font-bold px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-md flex items-center gap-1.5 transition'
          : 'text-xs font-bold px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-md flex items-center gap-1.5 transition';
      }

      function renderExtraModulesGrid() {
        const grid = el('extraModulesGrid');
        if (!grid) return;
        grid.innerHTML = EXTRA_CATEGORIES.map(cat => `
          <div class="home-card-pop bg-white/90 backdrop-blur rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-col gap-3">
            <div class="flex items-start gap-3">
              <div class="home-icon-bounce w-10 h-10 rounded-xl ${cat.bg} text-white text-xl flex items-center justify-center shrink-0 shadow-md">${cat.icon}</div>
              <div class="min-w-0">
                <div class="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <span>${cat.title}</span>
                  <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">${cat.models.length} 个模型</span>
                </div>
                <p class="text-xs text-slate-500 mt-0.5 leading-relaxed">${cat.desc}</p>
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5 mt-auto">
              ${cat.models.map(mid => `
                <button type="button" data-enter-extra="${mid}" class="text-xs font-medium px-2.5 py-1.5 rounded-lg border transition ${cat.btnCls}">${EXTRA_MODELS[mid].title}</button>
              `).join('')}
            </div>
          </div>
        `).join('');

        grid.querySelectorAll('[data-enter-extra]').forEach(btn => {
          btn.addEventListener('click', () => enterExtraModel(btn.dataset.enterExtra));
        });
      }

      const FEATURED_PLAZA_MODELS = [
        {
          id: 'plaza_tube',
          tag: '圆周临界',
          tagCls: 'bg-violet-50 border-violet-200 text-violet-700',
          icon: '⭕',
          title: '双壁圆管最高点',
          desc: '对比单内壁脱轨与双壁管零速通过临界，直观观察支撑力 N 方向翻转。',
          tpl: 'custom_tube'
        },
        {
          id: 'plaza_plank',
          tag: '板块模型',
          tagCls: 'bg-amber-50 border-amber-200 text-amber-700',
          icon: '🪵',
          title: '板块共速与相对位移',
          desc: '观察等大反向滑动摩擦力、滑块减速与木板加速直至共速的完整过程。',
          tpl: 'plank_block'
        },
        {
          id: 'plaza_pendulum',
          tag: '轻绳张力',
          tagCls: 'bg-sky-50 border-sky-200 text-sky-700',
          icon: '🧵',
          title: '单摆轻绳张力',
          desc: '直观呈现摆球最低点最大张力 T 与重力分量的实时向量变化。',
          tpl: 'pendulum'
        },
        {
          id: 'plaza_slope_e',
          tag: '斜面电场',
          tagCls: 'bg-rose-50 border-rose-200 text-rose-700',
          icon: '⚡',
          title: '斜面 + 匀强电场',
          desc: '叠加重力与水平电场力，动态调节 E 观察等效重力方向与滑动临界。',
          tpl: 'slope_e'
        },
        {
          id: 'plaza_slope_hit',
          tag: '动量守恒',
          tagCls: 'bg-indigo-50 border-indigo-200 text-indigo-700',
          icon: '🎱',
          title: '斜面撞球动量守恒',
          desc: '光滑斜面滑下后弹性碰撞目标球，实时核对系统动量 pₓ 与动能分配。',
          tpl: 'slope_hit'
        },
        {
          id: 'plaza_dual_spring',
          tag: '弹簧简谐',
          tagCls: 'bg-emerald-50 border-emerald-200 text-emerald-700',
          icon: '🌀',
          title: '双球弹簧简谐',
          desc: '无重力轻弹簧连接双滑块，体验共速瞬间弹簧弹性势能达到极大值。',
          tpl: 'dual_spring'
        },
        {
          id: 'plaza_em_combo',
          tag: '复合场',
          tagCls: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700',
          icon: '🧲',
          title: '复合场先磁后电',
          desc: '带电粒子先经匀强磁场圆弧偏转，再射入偏转电场做类平抛运动。',
          tpl: 'em_combo'
        },
        {
          id: 'plaza_force_t',
          tag: '变力加速',
          tagCls: 'bg-teal-50 border-teal-200 text-teal-700',
          icon: '📈',
          title: '变力 F(t) 脉冲加速',
          desc: '用表达式 F(t)=8·sin(t) 驱动滑块，实时观察 v-t 与动能曲线演化。',
          tpl: 'custom_force_t'
        }
      ];

      function loadPlazaSceneByKey(tpl) {
        if (tpl === 'custom_tube') {
          brainState.playing = false;
          brainState.t = 0;
          brainState.events = [];
          brainState.history = {};
          brainState.lastEvT = -1;
          brainState.cam = { x: 0, y: 0, zoom: 1.0 };
          if (el('brainZoomLabel')) el('brainZoomLabel').textContent = '100%';
          brainState.g = 10;
          brainNextId = 1;
          const arcId = brainNextId++, ballId = brainNextId++;
          brainState.entities = [
            { id: arcId, kind: 'arc', mode: 'tube', name: '双壁圆管', cx: 6.6, cy: 3.8, R: 2.0, tubeW: 0.72, a1: 0, a2: 360, mu: 0.0 },
            { id: ballId, kind: 'body', shape: 'ball', name: '小球 A', x: 6.6, y: 5.8, vx: 6.8, vy: 0, mass: 1.5, massless: false, q: 0, r: 0.34, e: 0.9, color: '#7c3aed', trail: [], statusText: '静止 · 待释放' }
          ];
          brainState.selectedId = ballId;
          el('btnBrainToggleG').textContent = 'g=10';
          brainState.snapshot = JSON.stringify(brainState.entities);
          updateBrainPlayUI(); renderBrainInspector(); updateBrainLint(); renderBrain(); renderBrainChart();
          return;
        }
        if (tpl === 'custom_force_t') {
          brainState.playing = false;
          brainState.t = 0;
          brainState.events = [];
          brainState.history = {};
          brainState.lastEvT = -1;
          brainState.cam = { x: 0, y: 0, zoom: 1.0 };
          if (el('brainZoomLabel')) el('brainZoomLabel').textContent = '100%';
          brainState.g = 10;
          brainNextId = 1;
          const blkId = brainNextId++;
          brainState.entities = [
            { id: brainNextId++, kind: 'surface', name: '水平轨道', x1: 0.8, y1: 5.4, x2: 13.0, y2: 5.4, mu: 0.05, beltSpeed: 0 },
            { id: blkId, kind: 'body', shape: 'block', name: '滑块 A', x: 3.2, y: 5.14, vx: 0, vy: 0, mass: 2, massless: false, q: 0, w: 0.8, h: 0.52, mu: 0.1, e: 0.3, Fext: 0, Fexpr: '8*sin(t)', color: '#0d9488', trail: [], statusText: '静止 · 待释放' }
          ];
          brainState.selectedId = blkId;
          el('btnBrainToggleG').textContent = 'g=10';
          brainState.snapshot = JSON.stringify(brainState.entities);
          updateBrainPlayUI(); renderBrainInspector(); updateBrainLint(); renderBrain(); renderBrainChart();
          return;
        }
        loadBrainTemplate(tpl);
      }

      function renderFeaturedPlazaGrid() {
        const grid = el('featuredPlazaGrid');
        if (!grid) return;
        grid.innerHTML = FEATURED_PLAZA_MODELS.map(item => `
          <div role="button" tabindex="0" data-plaza-open="${item.tpl}" class="home-card-pop bg-white/90 backdrop-blur rounded-2xl border border-slate-200/80 p-3.5 shadow-sm flex flex-col gap-2 cursor-pointer text-left hover:border-violet-300 transition">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.tagCls}">${item.tag}</span>
              <span class="text-base leading-none">${item.icon}</span>
            </div>
            <div class="text-sm font-bold text-slate-900">${item.title}</div>
            <p class="text-[11px] text-slate-500 leading-relaxed flex-1">${item.desc}</p>
            <div class="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
              <span class="text-[11px] font-semibold text-violet-600">打开实验 →</span>
              <button type="button" data-plaza-share="${item.tpl}" class="text-[10px] font-semibold px-2 py-1 rounded-lg bg-slate-50 hover:bg-violet-50 border border-slate-200 hover:border-violet-200 text-slate-600 hover:text-violet-700 transition">复制链接</button>
            </div>
          </div>
        `).join('');

        grid.querySelectorAll('[data-plaza-open]').forEach(card => {
          card.addEventListener('click', () => {
            loadPlazaSceneByKey(card.dataset.plazaOpen);
            showView('brain');
            const hash = encodeBrainHash();
            try { history.replaceState(null, '', hash); } catch (e) {}
            showToast('已载入精选模型（URL 已同步，可直接复制分享）');
          });
        });
        grid.querySelectorAll('[data-plaza-share]').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const prevSnapshot = brainState.snapshot;
            loadPlazaSceneByKey(btn.dataset.plazaShare);
            const hash = encodeBrainHash();
            const url = location.href.split('#')[0] + hash;
            try {
              await navigator.clipboard.writeText(url);
              showToast('已复制该模型的 #brain= 分享链接');
            } catch (err) {
              try { history.replaceState(null, '', hash); } catch (_) {}
              showToast('已写入地址栏哈希，请手动复制分享');
            }
            if (prevSnapshot) brainState.snapshot = prevSnapshot;
          });
        });
      }

      function enterExtraModel(modelId) {
        const m = EXTRA_MODELS[modelId];
        if (!m) return;
        const cat = EXTRA_CATEGORIES.find(c => c.id === m.cat);
        extraState.modelId = modelId;
        extraState.params = { ...m.defaults };
        extraState.t = 0;
        extraState.lastCritTag = null;
        extraState.orbitCache = null;
        if (el('extraSpeedInput')) el('extraSpeedInput').value = extraState.speed;

        el('extraHeaderIcon').textContent = cat.icon;
        el('extraHeaderIcon').className = `w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0 shadow-sm text-base ${cat.bg}`;
        el('extraHeaderTitle').textContent = m.title;
        el('extraHeaderSub').textContent = `普通模式 · ${cat.title}`;
        el('extraFormulaNote').innerHTML = m.formula;

        // Render sibling model tabs
        const tabs = el('extraModelTabs');
        tabs.innerHTML = cat.models.map(mid => {
          const active = mid === modelId;
          const cls = active
            ? `text-xs px-2.5 py-1.5 rounded-md border whitespace-nowrap transition ${cat.tabActive}`
            : 'text-xs px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 whitespace-nowrap transition';
          return `<button type="button" data-switch-extra="${mid}" class="${cls}">${EXTRA_MODELS[mid].title}</button>`;
        }).join('');
        tabs.querySelectorAll('[data-switch-extra]').forEach(btn => {
          btn.addEventListener('click', () => enterExtraModel(btn.dataset.switchExtra));
        });

        // Build controls
        const ctrlWrap = el('extraControls');
        ctrlWrap.innerHTML = m.controls.map(c => `
          <div>
            <div class="flex justify-between text-[11px] mb-1">
              <label class="text-slate-600">${c.label}</label>
              <input type="number" data-extra-num="${c.key}" min="${c.min}" max="${c.max}" step="${c.step}" value="${extraState.params[c.key]}" class="w-16 text-right text-xs font-semibold border border-slate-200 rounded px-1 py-0.5 tabular" />
            </div>
            <input type="range" data-extra-rng="${c.key}" min="${c.min}" max="${c.max}" step="${c.step}" value="${extraState.params[c.key]}" />
          </div>
        `).join('');

        m.controls.forEach(c => {
          const rng = ctrlWrap.querySelector(`[data-extra-rng="${c.key}"]`);
          const num = ctrlWrap.querySelector(`[data-extra-num="${c.key}"]`);
          const apply = (val) => {
            const v = parseFloat(val);
            if (Number.isNaN(v)) return;
            extraState.params[c.key] = Math.max(c.min, Math.min(c.max, v));
            rng.value = extraState.params[c.key];
            num.value = extraState.params[c.key];
            extraState.orbitCache = null;
            if (extraState.modelId.startsWith('em_')) extraState.t = 0;
            renderExtra();
          };
          rng.addEventListener('input', e => apply(e.target.value));
          num.addEventListener('change', e => apply(e.target.value));
        });

        showView('extra');
      }

      function setExtraReadouts(items) {
        el('extraReadouts').innerHTML = items.map(it => `
          <div class="${it.bg || 'bg-slate-50'} rounded-lg py-1.5 px-1.5">
            <div class="text-[10px] ${it.lblCls || 'text-slate-500'}">${it.label}</div>
            <div class="text-xs font-bold ${it.valCls || 'text-slate-900'}">${it.value}</div>
          </div>
        `).join('');
      }

      function setExtraBadge(text, cls) {
        const b = el('extraStatusBadge');
        b.textContent = text;
        b.className = `text-xs font-semibold px-2.5 py-1 rounded-full border shadow-sm backdrop-blur ${cls || 'bg-white/95 border-slate-200 text-slate-700'}`;
      }

      // RK4 Orbit builder for Kepler
      function buildKeplerOrbit(gm, rp, vp) {
        const eps = 0.5 * vp * vp - gm / rp;
        // For bound orbits (circle or ellipse), use exact analytical Kepler equation for ZERO drift & perfect closure
        if (eps < -1e-4) {
          const a = -gm / (2 * eps);
          const e = Math.abs(1 - rp / a);
          const p = a * (1 - e * e);
          const period = 2 * Math.PI * Math.sqrt(a * a * a / gm);
          const nMean = (2 * Math.PI) / period;
          const hAng = rp * vp;
          const steps = 360;
          const pts = [];
          for (let i = 0; i <= steps; i++) {
            const t = (i / steps) * period;
            const M = nMean * t;
            // Solve Kepler's equation M = E - e sin(E) via Newton-Raphson
            let E = M;
            for (let it = 0; it < 8; it++) {
              E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
            }
            const sinNu = (Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E)) / (1 - e * Math.cos(E));
            const cosNu = (Math.cos(E) - e) / (1 - e * Math.cos(E));
            const nu = Math.atan2(sinNu, cosNu);
            const r = p / (1 + e * Math.cos(nu));
            const x = r * Math.cos(nu);
            const y = r * Math.sin(nu);
            // Exact radial & tangential velocity components
            const vr = (gm / hAng) * e * Math.sin(nu);
            const vt = (gm / hAng) * (1 + e * Math.cos(nu));
            const vx = vr * Math.cos(nu) - vt * Math.sin(nu);
            const vy = vr * Math.sin(nu) + vt * Math.cos(nu);
            pts.push({ x, y, vx, vy, t });
          }
          return { pts, period };
        }

        // For parabolic / hyperbolic escape trajectories, use TRUE coupled 4-stage RK4
        const dt = 0.005;
        let x = rp, y = 0, vx = 0, vy = vp;
        const pts = [{ x, y, vx, vy, t: 0 }];
        const deriv = (s) => {
          const r2 = s[0] * s[0] + s[1] * s[1];
          const r = Math.sqrt(r2);
          const f = r < 0.15 ? 0 : -gm / (r2 * r);
          return [s[2], s[3], f * s[0], f * s[1]];
        };
        let t = 0;
        for (let i = 0; i < 1200; i++) {
          const st = [x, y, vx, vy];
          const k1 = deriv(st);
          const k2 = deriv(st.map((v, j) => v + 0.5 * dt * k1[j]));
          const k3 = deriv(st.map((v, j) => v + 0.5 * dt * k2[j]));
          const k4 = deriv(st.map((v, j) => v + dt * k3[j]));
          x += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
          y += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
          vx += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
          vy += (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
          t += dt;
          pts.push({ x, y, vx, vy, t });
          if (Math.hypot(x, y) > 10 || Math.hypot(x, y) < 0.25) break;
        }
        return { pts, period: null };
      }

      // Snells helper returning unit refracted vector or null (total internal reflection)
      function refractRay(dx, dy, nx, ny, n1, n2) {
        let dot = -(dx * nx + dy * ny);
        let nnx = nx, nny = ny;
        if (dot < 0) { nnx = -nx; nny = -ny; dot = -dot; }
        const eta = n1 / n2;
        const k = 1 - eta * eta * (1 - dot * dot);
        if (k < 0) return null;
        const c = Math.sqrt(k);
        return { x: eta * dx + (eta * dot - c) * nnx, y: eta * dy + (eta * dot - c) * nny };
      }

      function intersectSeg(ox, oy, dx, dy, x1, y1, x2, y2) {
        const sx = x2 - x1, sy = y2 - y1;
        const denom = dx * sy - dy * sx;
        if (Math.abs(denom) < 1e-8) return null;
        const qx = x1 - ox, qy = y1 - oy;
        const t = (qx * sy - qy * sx) / denom;
        const u = (qx * dy - qy * dx) / denom;
        if (t > 1e-4 && u >= -1e-4 && u <= 1.0001) {
          return { t, u, x: ox + t * dx, y: oy + t * dy };
        }
        return null;
      }

      function renderExtra() {
        if (el('viewExtraLab').classList.contains('hidden')) return;
        const { w, h } = resizeCanvas(extraCanvas);
        const ctx = extraCtx;
        const id = extraState.modelId;
        const p = extraState.params;
        ctx.clearRect(0, 0, w, h);

        // Background light grid
        if (id !== 'opt_wave_interfere') {
          ctx.save();
          ctx.strokeStyle = '#f1f5f9';
          ctx.lineWidth = 1;
          for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
          for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
          ctx.restore();
        }

        const vecBar = el('extraVecBar');
        if (vecBar) vecBar.classList.toggle('hidden', id.startsWith('opt_'));
        const dynBar = el('extraDynCircleBar');
        if (dynBar) {
          dynBar.classList.toggle('hidden', id !== 'em_bfield_circle');
          if (id === 'em_bfield_circle') {
            const curDyn = Math.round(p.dynMode || 0);
            dynBar.querySelectorAll('[data-dyn]').forEach(btn => {
              const active = Number(btn.dataset.dyn) === curDyn;
              btn.className = active
                ? 'px-2 py-1 rounded-md transition bg-rose-600 text-white'
                : 'px-2 py-1 rounded-md transition text-slate-600 hover:bg-slate-100';
            });
          }
        }

        if (id === 'orbit_kepler') {
          const vCirc = Math.sqrt(p.gm / p.rp);
          const vEsc = Math.sqrt(2 * p.gm / p.rp);
          const eps = 0.5 * p.vp * p.vp - p.gm / p.rp;
          const a = eps < -0.1 ? -p.gm / (2 * eps) : Infinity;
          const e = eps < -0.1 ? Math.abs(1 - p.rp / a) : 1 + Math.max(0, (p.rp * p.vp * p.vp / p.gm) - 2);
          const orbType = Math.abs(e) < 0.03 ? '正圆轨道' : eps < -0.1 ? '椭圆轨道' : '逃逸/双曲线';

          if (!extraState.orbitCache) extraState.orbitCache = buildKeplerOrbit(p.gm, p.rp, p.vp);
          const { pts, period } = extraState.orbitCache;

          const maxR = Math.min(8, Math.max(3, ...pts.map(pt => Math.hypot(pt.x, pt.y))));
          const scale = Math.min(w, h) * 0.42 / maxR;
          const cx = w / 2, cy = h / 2;

          // Star
          ctx.fillStyle = '#fef3c7';
          ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();

          // Orbit curve
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 2;
          ctx.beginPath();
          pts.forEach((pt, idx) => {
            const px = cx + pt.x * scale, py = cy - pt.y * scale;
            if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          });
          ctx.stroke();

          // Active satellite & Kepler sector sweep
          const totalT = period || pts[pts.length - 1].t;
          const curT = extraState.t % Math.max(0.1, totalT);
          const idx = Math.min(pts.length - 1, Math.floor((curT / totalT) * (pts.length - 1)));
          const sat = pts[idx];
          const secStart = Math.max(0, idx - 18);

          ctx.fillStyle = 'rgba(2,132,199,0.16)';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          for (let i = secStart; i <= idx; i++) {
            ctx.lineTo(cx + pts[i].x * scale, cy - pts[i].y * scale);
          }
          ctx.closePath();
          ctx.fill();

          const sx = cx + sat.x * scale, sy = cy - sat.y * scale;
          ctx.fillStyle = '#0284c7';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          const speed = Math.hypot(sat.vx, sat.vy);
          const rCur = Math.max(0.2, Math.hypot(sat.x, sat.y));
          if (extraState.showVectors) {
            // Gravitational force (per unit mass a = GM/r²) pointing toward central star
            const aMag = p.gm / (rCur * rCur);
            const aMax = p.gm / (Math.max(0.2, p.rp) * Math.max(0.2, p.rp));
            const fLen = Math.max(24, Math.min(72, (aMag / Math.max(1, aMax)) * 60 + 14));
            const ux = (cx - sx) / Math.max(1, Math.hypot(cx - sx, cy - sy));
            const uy = (cy - sy) / Math.max(1, Math.hypot(cx - sx, cy - sy));
            drawArrow(ctx, sx, sy, sx + ux * fLen, sy + uy * fLen, '#d97706', 2.4, `F引`);
            drawArrow(ctx, sx, sy, sx + sat.vx * 2.2, sy - sat.vy * 2.2, '#0ea5e9', 2, `v=${speed.toFixed(1)}`, true);
          }

          setExtraBadge(orbType, eps < -0.1 ? 'bg-sky-50 border-sky-200 text-sky-700' : 'bg-rose-50 border-rose-200 text-rose-700');
          setExtraReadouts([
            { label: '当前速率 v', value: `${speed.toFixed(2)}`, bg: 'bg-sky-50', lblCls: 'text-sky-700', valCls: 'text-sky-900' },
            { label: '轨道偏心率 e', value: e.toFixed(3), bg: 'bg-indigo-50', lblCls: 'text-indigo-700', valCls: 'text-indigo-900' },
            { label: '圆轨临界 v圆', value: `${vCirc.toFixed(2)}` },
            { label: '逃逸速度 v逃', value: `${vEsc.toFixed(2)}` },
            { label: '当前距星 r', value: `${Math.hypot(sat.x, sat.y).toFixed(2)}` },
            { label: '轨道周期 T', value: period ? `${period.toFixed(2)}s` : '不闭合' }
          ]);
        }

        else if (id === 'orbit_transfer') {
          const r1 = Math.min(p.r1, p.r2 - 0.3);
          const r2 = Math.max(p.r2, r1 + 0.3);
          const aT = (r1 + r2) / 2;
          const eT = (r2 - r1) / (r2 + r1);
          const v1 = Math.sqrt(p.gm / r1);
          const v2 = Math.sqrt(p.gm / r2);
          const vtp = Math.sqrt(p.gm * (2 / r1 - 1 / aT));
          const vta = Math.sqrt(p.gm * (2 / r2 - 1 / aT));
          const dv1 = vtp - v1, dv2 = v2 - vta;
          const tTrans = Math.PI * Math.sqrt(aT * aT * aT / p.gm);

          const scale = Math.min(w, h) * 0.42 / r2;
          const cx = w / 2, cy = h / 2;

          // Inner & outer circular orbits
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.arc(cx, cy, r1 * scale, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#059669'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(cx, cy, r2 * scale, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);

          // Transfer ellipse (exact parametric upper half nu: 0 -> π matching spacecraft path!)
          ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let i = 0; i <= 80; i++) {
            const nu = (i / 80) * Math.PI;
            const rr = (aT * (1 - eT * eT)) / (1 + eT * Math.cos(nu));
            const ex = cx + rr * Math.cos(nu) * scale;
            const ey = cy - rr * Math.sin(nu) * scale;
            if (i === 0) ctx.moveTo(ex, ey); else ctx.lineTo(ex, ey);
          }
          ctx.stroke();

          // Planet
          ctx.fillStyle = '#0284c7';
          ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();

          // Ignition markers
          const burn1X = cx + r1 * scale, burn2X = cx - r2 * scale;
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath(); ctx.arc(burn1X, cy, 5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(burn2X, cy, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#b45309'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('点火1', burn1X, cy + 18);
          ctx.fillText('点火2', burn2X, cy + 18);

          // Animate cycle: inner (2s) -> transfer (3s) -> outer (2.5s)
          const phaseT = extraState.t % 7.5;
          let sx, sy, stageLabel, curV, vdx = 0, vdy = 0, rNow = r1;
          if (phaseT < 2.0) {
            const ang = (phaseT / 2.0) * Math.PI * 2;
            sx = cx + Math.cos(ang) * r1 * scale;
            sy = cy - Math.sin(ang) * r1 * scale;
            vdx = -Math.sin(ang); vdy = -Math.cos(ang);
            rNow = r1;
            stageLabel = '内圆轨道巡航'; curV = v1;
          } else if (phaseT < 5.0) {
            const u = (phaseT - 2.0) / 3.0;
            const nu = u * Math.PI;
            const pSemi = aT * (1 - eT * eT);
            const rr = pSemi / (1 + eT * Math.cos(nu));
            sx = cx + rr * Math.cos(nu) * scale;
            sy = cy - rr * Math.sin(nu) * scale;
            const drdnu = (pSemi * eT * Math.sin(nu)) / Math.pow(1 + eT * Math.cos(nu), 2);
            const tx = drdnu * Math.cos(nu) - rr * Math.sin(nu);
            const ty = -(drdnu * Math.sin(nu) + rr * Math.cos(nu));
            const tLen = Math.max(1e-5, Math.hypot(tx, ty));
            vdx = tx / tLen; vdy = ty / tLen;
            rNow = rr;
            stageLabel = '椭圆转移爬升中'; curV = vtp + (vta - vtp) * u;
          } else {
            const ang = Math.PI + ((phaseT - 5.0) / 2.5) * Math.PI * 2;
            sx = cx + Math.cos(ang) * r2 * scale;
            sy = cy - Math.sin(ang) * r2 * scale;
            vdx = -Math.sin(ang); vdy = -Math.cos(ang);
            rNow = r2;
            stageLabel = '外圆轨道入轨'; curV = v2;
          }

          ctx.fillStyle = '#4f46e5'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          if (extraState.showVectors) {
            const fMaxT = p.gm / (r1 * r1);
            const fCurT = p.gm / (rNow * rNow);
            const fLen = Math.max(20, Math.min(68, (fCurT / Math.max(1, fMaxT)) * 56 + 12));
            const dLen = Math.max(1, Math.hypot(cx - sx, cy - sy));
            drawArrow(ctx, sx, sy, sx + ((cx - sx) / dLen) * fLen, sy + ((cy - sy) / dLen) * fLen, '#d97706', 2.4, 'F引');
            const vLen = Math.max(24, Math.min(62, (curV / Math.max(1, vtp)) * 54));
            drawArrow(ctx, sx, sy, sx + vdx * vLen, sy + vdy * vLen, '#0ea5e9', 2, `v=${curV.toFixed(1)}`, true);
          }

          setExtraBadge(stageLabel, 'bg-sky-50 border-sky-200 text-sky-700');
          setExtraReadouts([
            { label: '内圆速度 v₁', value: v1.toFixed(2) },
            { label: '外圆速度 v₂', value: v2.toFixed(2) },
            { label: '一次点火 Δv₁', value: `+${dv1.toFixed(2)}`, bg: 'bg-amber-50', lblCls: 'text-amber-700', valCls: 'text-amber-900' },
            { label: '二次点火 Δv₂', value: `+${dv2.toFixed(2)}`, bg: 'bg-emerald-50', lblCls: 'text-emerald-700', valCls: 'text-emerald-900' },
            { label: '当前估算速度', value: curV.toFixed(2), bg: 'bg-indigo-50' },
            { label: '转移时间 t', value: `${tTrans.toFixed(2)}s` }
          ]);
        }

        else if (id === 'orbit_binary') {
          const G = 40;
          const mSum = p.m1 + p.m2;
          const r1 = (p.m2 / mSum) * p.L;
          const r2 = (p.m1 / mSum) * p.L;
          const omega = Math.sqrt(G * mSum / Math.pow(p.L, 3));
          const T = (2 * Math.PI) / omega;
          const scale = Math.min(w, h) * 0.40 / Math.max(r1, r2, 1);
          const cx = w / 2, cy = h / 2;

          ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.arc(cx, cy, r1 * scale, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#fde68a';
          ctx.beginPath(); ctx.arc(cx, cy, r2 * scale, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);

          const ang = omega * extraState.t;
          const x1 = cx + Math.cos(ang) * r1 * scale, y1 = cy - Math.sin(ang) * r1 * scale;
          const x2 = cx - Math.cos(ang) * r2 * scale, y2 = cy + Math.sin(ang) * r2 * scale;

          // Connecting line
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

          // Center of mass cross
          ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx - 7, cy); ctx.lineTo(cx + 7, cy); ctx.moveTo(cx, cy - 7); ctx.lineTo(cx, cy + 7); ctx.stroke();

          const rad1 = 8 + Math.sqrt(p.m1) * 3.2;
          const rad2 = 8 + Math.sqrt(p.m2) * 3.2;
          ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.arc(x1, y1, rad1, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(x2, y2, rad2, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(`m₁`, x1, y1); ctx.fillText(`m₂`, x2, y2);

          if (extraState.showVectors) {
            const dx12 = x2 - x1, dy12 = y2 - y1;
            const d12 = Math.max(1, Math.hypot(dx12, dy12));
            const ux = dx12 / d12, uy = dy12 / d12;
            const fLen = Math.max(24, Math.min(54, d12 * 0.28));
            drawArrow(ctx, x1 + ux * rad1, y1 + uy * rad1, x1 + ux * (rad1 + fLen), y1 + uy * (rad1 + fLen), '#d97706', 2.3, 'F引');
            drawArrow(ctx, x2 - ux * rad2, y2 - uy * rad2, x2 - ux * (rad2 + fLen), y2 - uy * (rad2 + fLen), '#d97706', 2.3, 'F引');
            const v1Mag = omega * r1, v2Mag = omega * r2;
            const vMax = Math.max(0.1, v1Mag, v2Mag);
            const v1Len = Math.max(20, (v1Mag / vMax) * 52);
            const v2Len = Math.max(20, (v2Mag / vMax) * 52);
            drawArrow(ctx, x1, y1, x1 - Math.sin(ang) * v1Len, y1 - Math.cos(ang) * v1Len, '#0ea5e9', 2, `v₁=${v1Mag.toFixed(1)}`, true);
            drawArrow(ctx, x2, y2, x2 + Math.sin(ang) * v2Len, y2 + Math.cos(ang) * v2Len, '#0ea5e9', 2, `v₂=${v2Mag.toFixed(1)}`, true);
          }

          setExtraBadge('同角速度绕质心', 'bg-sky-50 border-sky-200 text-sky-700');
          setExtraReadouts([
            { label: '星A半径 r₁', value: r1.toFixed(2), bg: 'bg-sky-50' },
            { label: '星B半径 r₂', value: r2.toFixed(2), bg: 'bg-amber-50' },
            { label: '半径比 r₁/r₂', value: (r1 / r2).toFixed(2) },
            { label: '质量比 m₂/m₁', value: (p.m2 / p.m1).toFixed(2) },
            { label: '角速度 ω', value: `${omega.toFixed(2)} rad/s` },
            { label: '公转周期 T', value: `${T.toFixed(2)} s` }
          ]);
        }

        else if (id === 'em_efield_deflect') {
          const E = p.U / p.d;
          const a = p.qm * E;
          const tExit = p.L / p.v0;
          const yExit = 0.5 * a * tExit * tExit;
          const vyExit = a * tExit;
          const tanTh = vyExit / p.v0;
          const hitPlate = yExit >= p.d / 2;

          const worldW = p.L + 3.8;
          const scale = Math.min((w - 80) / worldW, (h - 90) / (p.d + 2.6));
          const x0 = 56, cy = h / 2;
          const topY = cy - (p.d / 2) * scale;
          const botY = cy + (p.d / 2) * scale;
          const plateEndX = x0 + p.L * scale;

          // Parallel plates
          ctx.fillStyle = '#fee2e2'; ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2;
          ctx.fillRect(x0, topY - 12, p.L * scale, 12); ctx.strokeRect(x0, topY - 12, p.L * scale, 12);
          ctx.fillStyle = '#dbeafe'; ctx.strokeStyle = '#2563eb';
          ctx.fillRect(x0, botY, p.L * scale, 12); ctx.strokeRect(x0, botY, p.L * scale, 12);

          // E-field arrows
          ctx.strokeStyle = 'rgba(225,29,72,0.25)'; ctx.lineWidth = 1.2;
          for (let fx = x0 + 20; fx < plateEndX - 10; fx += 34) {
            drawArrow(ctx, fx, topY + 6, fx, botY - 6, 'rgba(225,29,72,0.35)', 1.2, '');
          }
          // Midline
          ctx.strokeStyle = '#cbd5e1'; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(20, cy); ctx.lineTo(w - 20, cy); ctx.stroke();
          ctx.setLineDash([]);

          // Parabolic path inside plates
          ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 2.6;
          ctx.beginPath();
          let hitX = p.L, hitY = yExit;
          const steps = 60;
          for (let i = 0; i <= steps; i++) {
            const xm = (i / steps) * p.L;
            const tt = xm / p.v0;
            const ym = 0.5 * a * tt * tt;
            if (ym >= p.d / 2) { hitX = xm; hitY = p.d / 2; break; }
            const px = x0 + xm * scale, py = cy + ym * scale;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.lineTo(x0 + hitX * scale, cy + hitY * scale);
          ctx.stroke();

          if (!hitPlate) {
            // Straight exit line & reverse extension to midpoint (L/2, 0)
            const extLen = 2.6;
            ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(plateEndX, cy + yExit * scale);
            ctx.lineTo(plateEndX + extLen * scale, cy + (yExit + extLen * tanTh) * scale);
            ctx.stroke();

            ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(plateEndX, cy + yExit * scale);
            ctx.lineTo(x0 + (p.L / 2) * scale, cy);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#e11d48';
            ctx.beginPath(); ctx.arc(x0 + (p.L / 2) * scale, cy, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('中点 L/2', x0 + (p.L / 2) * scale, cy - 12);
          }

          // Animated particle
          const tMax = hitPlate ? (hitX / p.v0) : (tExit + 2.4 / p.v0);
          const tt = extraState.t % Math.max(0.2, tMax + 0.4);
          let px, py;
          if (tt <= Math.min(tExit, hitX / p.v0)) {
            px = x0 + p.v0 * tt * scale;
            py = cy + 0.5 * a * tt * tt * scale;
          } else if (!hitPlate) {
            const dtOut = tt - tExit;
            px = plateEndX + p.v0 * Math.min(dtOut, 2.4 / p.v0) * scale;
            py = cy + (yExit + vyExit * Math.min(dtOut, 2.4 / p.v0)) * scale;
          } else {
            px = x0 + hitX * scale; py = cy + hitY * scale;
          }
          ctx.fillStyle = '#4f46e5'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          if (extraState.showVectors) {
            const inside = tt <= Math.min(tExit, hitX / p.v0);
            const curVx = p.v0;
            const curVy = inside ? (a * tt) : vyExit;
            const curV = Math.hypot(curVx, curVy);
            if (inside && !(hitPlate && tt >= hitX / p.v0)) {
              drawArrow(ctx, px, py, px, py + 44, '#e11d48', 2.4, `F电`);
            }
            const vLen = Math.max(28, Math.min(58, curV * 5));
            drawArrow(ctx, px, py, px + (curVx / Math.max(0.1, curV)) * vLen, py + (curVy / Math.max(0.1, curV)) * vLen, '#0ea5e9', 2, `v=${curV.toFixed(1)}`, true);
          }

          if (tt >= Math.min(tExit, hitX / p.v0) && tt < Math.min(tExit, hitX / p.v0) + 0.08) triggerExtraCritPause('ef_exit', hitPlate ? '粒子打到下极板' : '粒子飞出极板');
          setExtraBadge(hitPlate ? '打到下极板!' : '飞出板后匀速直线', hitPlate ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700');
          setExtraReadouts([
            { label: '场强 E = U/d', value: `${E.toFixed(1)} V/m` },
            { label: '侧移量 y', value: `${Math.min(yExit, p.d/2).toFixed(2)} m`, bg: 'bg-indigo-50' },
            { label: '偏转角 θ', value: `${(Math.atan(tanTh) * 180 / Math.PI).toFixed(1)}°`, bg: 'bg-sky-50' },
            { label: 'tanθ', value: tanTh.toFixed(2) },
            { label: '出板时间 t', value: `${tExit.toFixed(2)} s` },
            { label: '板内加速度 a', value: `${a.toFixed(1)} m/s²` }
          ]);
        }

        else if (id === 'em_bfield_circle') {
          const R = p.v0 / Math.max(0.05, p.qm * p.B);
          const T = (2 * Math.PI) / (p.qm * p.B);
          const scale = Math.min((w - 110) / Math.max(p.W + 1.5, 5), (h - 90) / Math.max(2.6 * Math.min(R, 4), 4.5));
          const xStart = 70;
          const bW = p.W * scale;
          const yIn = h * 0.25;

          // Magnetic field region (× symbols)
          ctx.fillStyle = 'rgba(241,245,249,0.8)';
          ctx.fillRect(xStart, 24, bW, h - 48);
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
          ctx.strokeRect(xStart, 24, bW, h - 48);
          ctx.setLineDash([]);
          ctx.fillStyle = '#94a3b8'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (let mx = xStart + 22; mx < xStart + bW - 10; mx += 34) {
            for (let my = 46; my < h - 38; my += 34) ctx.fillText('×', mx, my);
          }
          ctx.fillStyle = '#475569'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          ctx.fillText('B × (负电荷 q<0)', xStart + 8, 30);

          const incRad = ((p.incDeg || 0) * Math.PI) / 180;
          const dynMode = Math.round(p.dynMode || 0);
          const startAng = -Math.PI / 2 + incRad;
          const ocx = xStart - Math.cos(startAng) * R * scale;
          const ocy = yIn - Math.sin(startAng) * R * scale;

          // Dynamic Circle Overlay (放缩圆 / 旋转圆)
          if (dynMode === 1) {
            [0.45, 0.72, 1.0, 1.35, 1.75].forEach(fac => {
              const rr = R * fac;
              const cxG = xStart - Math.cos(startAng) * rr * scale;
              const cyG = yIn - Math.sin(startAng) * rr * scale;
              ctx.strokeStyle = 'rgba(2,132,199,0.28)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.arc(cxG, cyG, rr * scale, startAng, startAng + Math.PI, false);
              ctx.stroke();
            });
            const denom = Math.max(0.05, 1 - Math.cos(startAng));
            const rCrit = p.W / denom;
            const cxc = xStart - Math.cos(startAng) * rCrit * scale;
            const cyc = yIn - Math.sin(startAng) * rCrit * scale;
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.arc(cxc, cyc, rCrit * scale, startAng, startAng + Math.PI, false);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#b45309'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'right';
            ctx.fillText(`临界相切 R=${rCrit.toFixed(2)}m`, xStart + bW - 6, cyc - 8);
          } else if (dynMode === 2) {
            ctx.strokeStyle = 'rgba(13,148,136,0.22)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([3, 4]);
            ctx.beginPath();
            ctx.arc(xStart, yIn, R * scale, 0, Math.PI * 2);
            ctx.stroke();
            [-35, -18, 0, 18, 35].forEach(deg => {
              const sA = -Math.PI / 2 + (deg * Math.PI) / 180;
              const cxR = xStart - Math.cos(sA) * R * scale;
              const cyR = yIn - Math.sin(sA) * R * scale;
              ctx.strokeStyle = 'rgba(13,148,136,0.3)';
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.arc(cxR, cyR, R * scale, sA, sA + Math.PI * 1.15, false);
              ctx.stroke();
            });
            ctx.setLineDash([]);
          }

          let maxAng = Math.PI;
          let exitsLeft = true;
          for (let dA = 0.01; dA <= Math.PI * 1.98; dA += 0.01) {
            const aTest = startAng + dA;
            const xt = ocx + Math.cos(aTest) * R * scale;
            if (xt >= xStart + bW) { maxAng = dA; exitsLeft = false; break; }
            if (dA > 0.15 && xt <= xStart) { maxAng = dA; exitsLeft = true; break; }
          }

          ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(ocx, ocy, R * scale, startAng, startAng + maxAng, false);
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(ocx, ocy, 4, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(ocx, ocy); ctx.lineTo(xStart, yIn); ctx.stroke();
          ctx.setLineDash([]);

          const omega = p.qm * p.B;
          const tInField = maxAng / omega;
          const tt = extraState.t % Math.max(0.3, tInField + 0.5);
          const angNow = startAng + Math.min(tt, tInField) * omega;
          const px = ocx + Math.cos(angNow) * R * scale;
          const py = ocy + Math.sin(angNow) * R * scale;
          ctx.fillStyle = '#e11d48'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          if (extraState.showVectors) {
            // Centripetal Lorentz force always points radially inward to (ocx, ocy)
            const rux = -Math.cos(angNow), ruy = -Math.sin(angNow);
            drawArrow(ctx, px, py, px + rux * 48, py + ruy * 48, '#2563eb', 2.5, 'F洛 (向心)');
            // Tangential velocity (clockwise: angle increasing)
            const tux = -Math.sin(angNow), tuy = Math.cos(angNow);
            drawArrow(ctx, px, py, px + tux * 46, py + tuy * 46, '#0ea5e9', 2, `v=${p.v0.toFixed(1)}`, true);
          }

          if (tt >= tInField && tt < tInField + 0.08) triggerExtraCritPause('bf_exit', exitsLeft ? '粒子从左边界穿出' : '粒子从右边界射出');
          setExtraBadge(exitsLeft ? '从左边界半圆穿出' : '从右边界斜穿射出', 'bg-rose-50 border-rose-200 text-rose-700');
          setExtraReadouts([
            { label: '轨道半径 R', value: `${R.toFixed(2)} m`, bg: 'bg-rose-50' },
            { label: '完整周期 T', value: `${T.toFixed(2)} s`, bg: 'bg-indigo-50' },
            { label: '磁场内时间 t', value: `${tInField.toFixed(2)} s` },
            { label: '圆心角 θ', value: `${(maxAng * 180 / Math.PI).toFixed(1)}°` },
            { label: '角速度 ω', value: `${omega.toFixed(2)} rad/s` },
            { label: '穿出边界', value: exitsLeft ? '左边界' : '右边界' }
          ]);
        }

        else if (id === 'em_velocity_selector') {
          const vc = p.E / p.B;
          const diff = p.v0 - vc;
          const status = Math.abs(diff) < 0.08 ? '直穿通过 (v₀ = E/B)' : diff > 0 ? '洛伦兹力占优 → 向上偏' : '电场力占优 → 向下偏';

          const plateL = 5.5, plateD = 2.6;
          const scale = Math.min((w - 110) / (plateL + 1.5), (h - 90) / (plateD + 1.6));
          const x0 = 60, cy = h / 2;
          const topY = cy - (plateD / 2) * scale, botY = cy + (plateD / 2) * scale;

          // Plates & crossed B-field
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(x0, topY, plateL * scale, plateD * scale);
          ctx.fillStyle = '#fee2e2'; ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2;
          ctx.fillRect(x0, topY - 10, plateL * scale, 10); ctx.strokeRect(x0, topY - 10, plateL * scale, 10);
          ctx.fillStyle = '#dbeafe'; ctx.strokeStyle = '#2563eb';
          ctx.fillRect(x0, botY, plateL * scale, 10); ctx.strokeRect(x0, botY, plateL * scale, 10);
          ctx.fillStyle = '#94a3b8'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (let mx = x0 + 24; mx < x0 + plateL * scale - 12; mx += 36) {
            for (let my = topY + 24; my < botY - 16; my += 32) ctx.fillText('×', mx, my);
          }

          // Exit slit wall
          ctx.fillStyle = '#334155';
          ctx.fillRect(x0 + plateL * scale, topY - 10, 6, (plateD * scale) / 2 - 14);
          ctx.fillRect(x0 + plateL * scale, cy + 14, 6, (plateD * scale) / 2 - 14);

          // Trace for particle in crossed E (downward) & B (into page -> Lorentz qv×B)
          // Canvas coords (+x right, +y down, +z into page): q(v×B) = q(vy·B, -vx·B)
          const dt = 0.008;
          let x = 0, y = 0, vx = p.v0, vy = 0;
          const trace = [{ x, y, vx, vy }];
          for (let i = 0; i < 400; i++) {
            const ax = p.qm * (vy * p.B);
            const ay = p.qm * (p.E - vx * p.B); // +y down: E pushes down, vB pushes up
            vx += ax * dt; vy += ay * dt;
            x += vx * dt; y += vy * dt;
            trace.push({ x, y, vx, vy });
            if (x > plateL + 1.0 || Math.abs(y) >= plateD / 2) break;
          }

          ctx.strokeStyle = Math.abs(diff) < 0.08 ? '#059669' : '#4f46e5';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          trace.forEach((pt, idx) => {
            const px = x0 + pt.x * scale, py = cy + pt.y * scale;
            if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          });
          ctx.stroke();

          const idx = Math.min(trace.length - 1, Math.floor((extraState.t % 2.2) / 2.2 * (trace.length - 1)));
          const pt = trace[idx];
          const vxPt = x0 + pt.x * scale, vyPt = cy + pt.y * scale;
          ctx.fillStyle = Math.abs(diff) < 0.08 ? '#059669' : '#4f46e5';
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(vxPt, vyPt, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          if (extraState.showVectors) {
            const pNext = trace[Math.min(trace.length - 1, idx + 1)];
            const pPrev = trace[Math.max(0, idx - 1)];
            const dxT = pNext.x - pPrev.x, dyT = pNext.y - pPrev.y;
            const dT = Math.max(1e-5, Math.hypot(dxT, dyT));
            const tvx = dxT / dT, tvy = dyT / dT;
            const feMag = p.qm * p.E;
            const vNow = Math.hypot(pt.vx ?? p.v0, pt.vy ?? 0);
            const fbMag = p.qm * vNow * p.B;
            const fMaxV = Math.max(1e-4, feMag, fbMag);
            const feLen = Math.max(24, (feMag / fMaxV) * 52);
            const fbLen = Math.max(24, (fbMag / fMaxV) * 52);
            drawArrow(ctx, vxPt, vyPt, vxPt, vyPt + feLen, '#e11d48', 2.4, `F电`);
            drawArrow(ctx, vxPt, vyPt, vxPt + tvy * fbLen, vyPt - tvx * fbLen, '#2563eb', 2.4, `F洛`);
            drawArrow(ctx, vxPt, vyPt, vxPt + tvx * 46, vyPt + tvy * 46, '#0ea5e9', 2, `v`, true);
          }

          setExtraBadge(status, Math.abs(diff) < 0.08 ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-amber-50 border-amber-200 text-amber-800');
          setExtraReadouts([
            { label: '临界速度 E/B', value: `${vc.toFixed(2)} m/s`, bg: 'bg-emerald-50' },
            { label: '当前初速 v₀', value: `${p.v0.toFixed(2)} m/s`, bg: 'bg-indigo-50' },
            { label: '电场力/m (E)', value: `${(p.qm * p.E).toFixed(2)}` },
            { label: '洛伦兹力/m (v₀B)', value: `${(p.qm * p.v0 * p.B).toFixed(2)}` }
          ]);
        }

        else if (id === 'opt_snell') {
          const cx = w / 2, cy = h / 2;
          const th1 = p.theta1 * Math.PI / 180;
          const sin2 = (p.n1 / p.n2) * Math.sin(th1);
          const isTIR = sin2 > 1;
          const th2 = isTIR ? null : Math.asin(sin2);
          const crit = p.n1 > p.n2 ? (Math.asin(p.n2 / p.n1) * 180 / Math.PI) : null;

          // Media shading
          ctx.fillStyle = p.n1 > p.n2 ? '#e0f2fe' : '#f8fafc';
          ctx.fillRect(0, 0, w, cy);
          ctx.fillStyle = p.n2 > p.n1 ? '#e0f2fe' : '#f8fafc';
          ctx.fillRect(0, cy, w, h - cy);

          // Interface & normal
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(cx, 20); ctx.lineTo(cx, h - 20); ctx.stroke();
          ctx.setLineDash([]);

          const rLen = Math.min(w, h) * 0.40;
          const ix = cx - Math.sin(th1) * rLen, iy = cy - Math.cos(th1) * rLen;
          drawArrow(ctx, ix, iy, cx, cy, '#e11d48', 2.8, '入射光');

          const rx = cx + Math.sin(th1) * rLen, ry = cy - Math.cos(th1) * rLen;
          drawArrow(ctx, cx, cy, rx, ry, isTIR ? '#e11d48' : '#fb7185', isTIR ? 2.8 : 1.6, isTIR ? '全反射!' : '反射光', !isTIR);

          if (!isTIR) {
            const tx = cx + Math.sin(th2) * rLen, ty = cy + Math.cos(th2) * rLen;
            drawArrow(ctx, cx, cy, tx, ty, '#0284c7', 2.8, `θ₂=${(th2*180/Math.PI).toFixed(1)}°`);
          }

          ctx.fillStyle = '#334155'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
          ctx.fillText(`介质 1 (n₁ = ${p.n1.toFixed(2)})`, 18, 28);
          ctx.fillText(`介质 2 (n₂ = ${p.n2.toFixed(2)})`, 18, cy + 24);

          setExtraBadge(isTIR ? '发生全反射!' : '正常折射', isTIR ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-sky-50 border-sky-200 text-sky-700');
          setExtraReadouts([
            { label: '入射角 θ₁', value: `${p.theta1}°` },
            { label: '折射角 θ₂', value: isTIR ? '无折射' : `${(th2*180/Math.PI).toFixed(1)}°`, bg: 'bg-sky-50' },
            { label: '临界角 C', value: crit !== null ? `${crit.toFixed(1)}°` : '无临界角', bg: 'bg-amber-50' },
            { label: '相对折射率', value: (p.n1 / p.n2).toFixed(2) }
          ]);
        }

        else if (id === 'opt_prism') {
          const cx = w / 2, cy = h / 2 + 18;
          const side = Math.min(w, h) * 0.46;
          const halfA = (p.A / 2) * Math.PI / 180;
          const H = side * Math.cos(halfA);
          const halfB = side * Math.sin(halfA);

          const top = { x: cx, y: cy - H * 0.58 };
          const left = { x: cx - halfB, y: cy + H * 0.42 };
          const right = { x: cx + halfB, y: cy + H * 0.42 };

          // Prism glass triangle
          ctx.fillStyle = 'rgba(224,242,254,0.42)';
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(left.x, left.y); ctx.lineTo(right.x, right.y); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Entry point slightly above midpoint of left face
          const entry = {
            x: top.x * 0.56 + left.x * 0.44,
            y: top.y * 0.56 + left.y * 0.44
          };

          // Inward normal of left face points right-down (+cos(halfA), +sin(halfA))
          const inNormL = { x: Math.cos(halfA), y: Math.sin(halfA) };
          // Outward normal of left face points left-up (-cos(halfA), -sin(halfA))
          const outNormL = { x: -Math.cos(halfA), y: -Math.sin(halfA) };

          // Draw dashed normal at entry point
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(entry.x + outNormL.x * 38, entry.y + outNormL.y * 38);
          ctx.lineTo(entry.x + inNormL.x * 34, entry.y + inNormL.y * 34);
          ctx.stroke();
          ctx.setLineDash([]);

          // Incident angle i1 measured below outward normal (so beam comes from bottom-left heading right-up)
          const i1 = (p.incDeg * Math.PI) / 180;
          const normInAng = Math.atan2(inNormL.y, inNormL.x); // positive angle (down-right)
          // Subtracting i1 tilts direction upward toward horizontal/up-right
          const inAng = normInAng - i1;
          const rayDir = { x: Math.cos(inAng), y: Math.sin(inAng) };

          // Draw white incident beam coming from left to entry point
          const inLen = Math.min(w * 0.36, 150);
          ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(entry.x - rayDir.x * inLen, entry.y - rayDir.y * inLen);
          ctx.lineTo(entry.x, entry.y);
          ctx.stroke();
          // Tiny arrowhead on incident beam
          const ax = entry.x - rayDir.x * (inLen * 0.42), ay = entry.y - rayDir.y * (inLen * 0.42);
          drawArrow(ctx, ax - rayDir.x * 16, ay - rayDir.y * 16, ax, ay, '#1e293b', 2.4, '');

          // Trace spectrum (Red / Orange / Green / Blue / Violet) for rich, clear dispersion!
          const A_rad = (p.A * Math.PI) / 180;
          const spectrum = [
            { name: '红光', col: '#ef4444', offset: -0.5 },
            { name: '橙光', col: '#f97316', offset: -0.25 },
            { name: '绿光', col: '#10b981', offset: 0 },
            { name: '蓝光', col: '#2563eb', offset: 0.25 },
            { name: '紫光', col: '#7c3aed', offset: 0.5 }
          ];

          let deltaRed = null, deltaViolet = null;
          let tirCount = 0;

          spectrum.forEach(sp => {
            const n = Math.max(1.05, p.nBase + sp.offset * p.dispersion);
            const sinR1 = Math.sin(i1) / n;
            const r1 = Math.asin(Math.min(1, sinR1));
            const insideAng = normInAng - r1;
            const insideDir = { x: Math.cos(insideAng), y: Math.sin(insideAng) };

            // Intersect right face (top -> right)
            let hit = intersectSeg(entry.x, entry.y, insideDir.x, insideDir.y, top.x, top.y, right.x, right.y);
            if (!hit) {
              // Fall back to base if steep downward
              hit = intersectSeg(entry.x, entry.y, insideDir.x, insideDir.y, left.x, left.y, right.x, right.y);
              if (hit) {
                ctx.strokeStyle = sp.col; ctx.lineWidth = 2.0;
                ctx.beginPath(); ctx.moveTo(entry.x, entry.y); ctx.lineTo(hit.x, hit.y); ctx.stroke();
              }
              return;
            }

            // Draw ray inside prism
            ctx.strokeStyle = sp.col; ctx.lineWidth = 2.1;
            ctx.beginPath(); ctx.moveTo(entry.x, entry.y); ctx.lineTo(hit.x, hit.y); ctx.stroke();

            // Right face outward normal points right-down (+cos(halfA), +sin(halfA))? No:
            // Right face goes from top to right: dx = +sin(halfA), dy = +cos(halfA)
            // Outward normal pointing RIGHT-UP is (+cos(halfA), -sin(halfA))
            const outNormR = { x: Math.cos(halfA), y: -Math.sin(halfA) };
            const r2 = A_rad - r1;
            const sinI2 = n * Math.sin(r2);

            if (Math.abs(sinI2) >= 1.0) {
              // Total internal reflection on right face
              tirCount++;
              const refDir = {
                x: insideDir.x - 2 * (insideDir.x * outNormR.x + insideDir.y * outNormR.y) * outNormR.x,
                y: insideDir.y - 2 * (insideDir.x * outNormR.x + insideDir.y * outNormR.y) * outNormR.y
              };
              const hitBase = intersectSeg(hit.x, hit.y, refDir.x, refDir.y, left.x, left.y, right.x, right.y);
              ctx.strokeStyle = sp.col; ctx.lineWidth = 2.0; ctx.setLineDash([4, 3]);
              ctx.beginPath(); ctx.moveTo(hit.x, hit.y);
              ctx.lineTo(hitBase ? hitBase.x : hit.x + refDir.x * 120, hitBase ? hitBase.y : hit.y + refDir.y * 120);
              ctx.stroke();
              ctx.setLineDash([]);
            } else {
              const i2 = Math.asin(sinI2);
              const outAng = Math.atan2(outNormR.y, outNormR.x) + i2; // bent downward toward base
              const outDir = { x: Math.cos(outAng), y: Math.sin(outAng) };
              const outLen = Math.min(w * 0.42, 185);
              ctx.strokeStyle = sp.col; ctx.lineWidth = 2.4;
              ctx.beginPath(); ctx.moveTo(hit.x, hit.y); ctx.lineTo(hit.x + outDir.x * outLen, hit.y + outDir.y * outLen); ctx.stroke();

              const devDeg = (i1 + i2 - A_rad) * 180 / Math.PI;
              if (sp.name === '红光') deltaRed = devDeg;
              if (sp.name === '紫光') deltaViolet = devDeg;
            }
          });

          // Small label for Red / Violet at exit side
          ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
          if (deltaRed !== null) {
            ctx.fillStyle = '#ef4444'; ctx.fillText('红 (偏折小)', w - 82, 34);
          }
          if (deltaViolet !== null) {
            ctx.fillStyle = '#7c3aed'; ctx.fillText('紫 (偏折大)', w - 82, 52);
          }

          setExtraBadge(
            tirCount > 0 ? `右侧面发生全反射 (${tirCount}束)` : `顶角 A=${p.A}° · 色散 Δn=${p.dispersion.toFixed(2)}`,
            tirCount > 0 ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-amber-50 border-amber-200 text-amber-800'
          );
          setExtraReadouts([
            { label: '红光偏向角', value: deltaRed !== null ? `${deltaRed.toFixed(1)}°` : '全反射', bg: 'bg-rose-50' },
            { label: '紫光偏向角', value: deltaViolet !== null ? `${deltaViolet.toFixed(1)}°` : '全反射', bg: 'bg-violet-50' },
            { label: '红紫张角', value: (deltaRed !== null && deltaViolet !== null) ? `${Math.abs(deltaViolet - deltaRed).toFixed(1)}°` : '—', bg: 'bg-amber-50' },
            { label: '中心折射率', value: p.nBase.toFixed(2) }
          ]);
        }

        else if (id === 'opt_wave_interfere') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);

          const worldW = Math.max(8.5, p.d + 4.5);
          const scale = Math.min(w / worldW, h / 6.2);
          const cx = w / 2, cy = h / 2;
          const s1x = cx - (p.d / 2) * scale;
          const s2x = cx + (p.d / 2) * scale;
          const maxR = Math.hypot(w, h);
          const lamPx = p.lambda * scale;

          // Much calmer propagation speed so eyes can follow intersections easily
          const phase = (extraState.t * 0.22) % 1;
          const phiCycles = p.phaseDeg / 360;

          // 1. Draw constructive interference hyperbolas (波峰-波峰 & 波谷-波谷 交点轨迹线)
          const cFocus = p.d / 2;
          const minK = Math.ceil((-p.d / p.lambda) - phiCycles - 0.001);
          const maxK = Math.floor((p.d / p.lambda) - phiCycles + 0.001);
          ctx.save();
          ctx.strokeStyle = 'rgba(37,99,235,0.68)';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 4]);
          for (let k = minK; k <= maxK; k++) {
            const deltaR = (k + phiCycles) * p.lambda;
            if (Math.abs(deltaR) >= p.d - 0.05) continue;
            const a = deltaR / 2;
            if (Math.abs(a) < 1e-3) {
              ctx.beginPath();
              ctx.moveTo(cx, 0);
              ctx.lineTo(cx, h);
              ctx.stroke();
            } else {
              const b = Math.sqrt(Math.max(0, cFocus * cFocus - a * a));
              ctx.beginPath();
              for (let step = -40; step <= 40; step++) {
                const u = step * 0.08;
                const wx = a * Math.cosh(u);
                const wy = b * Math.sinh(u);
                const px = cx + wx * scale;
                const py = cy - wy * scale;
                if (step === -40) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
            }
          }
          ctx.restore();

          // 2. Draw red solid crests (波峰) & black dashed troughs (波谷)
          const collectRadii = (extraPhase, offset) => {
            const arr = [];
            const totalPhase = (phase + extraPhase + 10) % 1;
            const maxK = Math.ceil(maxR / Math.max(8, lamPx)) + 1;
            for (let k = -1; k <= maxK; k++) {
              const r = (k + offset + totalPhase) * lamPx;
              if (r > 4 && r < maxR) arr.push(r);
            }
            return arr;
          };

          const c1 = collectRadii(0, 0), t1 = collectRadii(0, 0.5);
          const c2 = collectRadii(phiCycles, 0), t2 = collectRadii(phiCycles, 0.5);

          const drawCircles = (ox, oy, radii, stroke, width, dash) => {
            ctx.save();
            ctx.strokeStyle = stroke;
            ctx.lineWidth = width;
            ctx.setLineDash(dash);
            for (const r of radii) {
              ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.restore();
          };
          drawCircles(s1x, cy, c1, 'rgba(220,38,38,0.8)', 1.5, []);
          drawCircles(s2x, cy, c2, 'rgba(220,38,38,0.8)', 1.5, []);
          drawCircles(s1x, cy, t1, 'rgba(30,41,59,0.72)', 1.2, [5, 5]);
          drawCircles(s2x, cy, t2, 'rgba(30,41,59,0.72)', 1.2, [5, 5]);

          // 3. Dot exact crest-crest (red) & trough-trough (dark) intersection points
          const dPx = s2x - s1x;
          const markIntersections = (arr1, arr2, fillCol) => {
            ctx.fillStyle = fillCol;
            for (const r1 of arr1) {
              for (const r2 of arr2) {
                if (r1 + r2 <= dPx || Math.abs(r1 - r2) >= dPx) continue;
                const x = (r1 * r1 - r2 * r2 + dPx * dPx) / (2 * dPx);
                const y2 = r1 * r1 - x * x;
                if (y2 <= 0) continue;
                const dy = Math.sqrt(y2);
                const ix = s1x + x;
                if (ix < -6 || ix > w + 6) continue;
                if (cy - dy >= -6 && cy - dy <= h + 6) {
                  ctx.beginPath(); ctx.arc(ix, cy - dy, 3.0, 0, Math.PI * 2); ctx.fill();
                }
                if (cy + dy >= -6 && cy + dy <= h + 6) {
                  ctx.beginPath(); ctx.arc(ix, cy + dy, 3.0, 0, Math.PI * 2); ctx.fill();
                }
              }
            }
          };
          markIntersections(c1, c2, '#dc2626');
          markIntersections(t1, t2, '#0f172a');

          // Sources S1, S2
          const drawSrc = (px, py, label) => {
            ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(label, px, py);
          };
          drawSrc(s1x, cy, 'S₁');
          drawSrc(s2x, cy, 'S₂');

          // Compact legend top-right
          ctx.save();
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.roundRect(w - 142, 12, 130, 58, 8); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2; ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(w - 130, 26); ctx.lineTo(w - 102, 26); ctx.stroke();
          ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
          ctx.beginPath(); ctx.moveTo(w - 130, 42); ctx.lineTo(w - 102, 42); ctx.stroke();
          ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 3]);
          ctx.beginPath(); ctx.moveTo(w - 130, 58); ctx.lineTo(w - 102, 58); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#334155'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('红实线：波峰', w - 96, 26);
          ctx.fillText('黑虚线：波谷', w - 96, 42);
          ctx.fillText('蓝虚线：加强线', w - 96, 58);
          ctx.restore();

          const maxOrders = Math.floor(p.d / p.lambda);
          setExtraBadge('慢速 · 加强线追踪', 'bg-blue-50 border-blue-200 text-blue-700');
          setExtraReadouts([
            { label: '波源间距 d', value: `${p.d.toFixed(1)} m` },
            { label: '波长 λ', value: `${p.lambda.toFixed(1)} m`, bg: 'bg-rose-50' },
            { label: '间距/波长比', value: (p.d / p.lambda).toFixed(2) },
            { label: '加强条纹总数', value: `${2 * maxOrders + 1} 条`, bg: 'bg-blue-50' }
          ]);
        }

        else if (id === 'emi_single_rod') {
          const Rtot = Math.max(0.2, p.R + p.r);
          const k = (p.B * p.B * p.L * p.L) / Rtot; // damping coeff F_amp = k * v
          const tau = p.m / Math.max(0.01, k);
          const vm = k > 1e-4 ? p.F / k : Infinity;
          const tNow = extraState.t % 7.0;
          // Exact analytical solution: v(t) = vm + (v0 - vm)*e^(-t/tau)
          let v = vm, x = 0, Q = 0;
          const dtSim = 0.01;
          const steps = Math.floor(tNow / dtSim);
          for (let i = 0; i < steps; i++) {
            const tt = i * dtSim;
            const vt = isFinite(vm) ? (vm + (p.v0 - vm) * Math.exp(-tt / tau)) : (p.v0 + (p.F / p.m) * tt);
            x += vt * dtSim;
            Q += k * vt * vt * dtSim;
          }
          v = isFinite(vm) ? (vm + (p.v0 - vm) * Math.exp(-tNow / tau)) : (p.v0 + (p.F / p.m) * tNow);
          const E = p.B * p.L * v;
          const I = E / Rtot;
          const Famp = p.B * I * p.L;
          const a = (p.F - Famp) / p.m;

          const padX = 68, railTop = h * 0.28, railBot = h * 0.72;
          const railW = w - padX * 2;
          // B-field region (×)
          ctx.fillStyle = 'rgba(241,245,249,0.75)';
          ctx.fillRect(padX, railTop - 16, railW, railBot - railTop + 32);
          ctx.fillStyle = '#94a3b8'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (let mx = padX + 26; mx < padX + railW - 14; mx += 36) {
            for (let my = railTop + 18; my < railBot - 12; my += 34) ctx.fillText('×', mx, my);
          }
          // Parallel rails & resistor R on the left
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(padX, railTop); ctx.lineTo(padX + railW, railTop);
          ctx.moveTo(padX, railBot); ctx.lineTo(padX + railW, railBot);
          ctx.moveTo(padX, railTop); ctx.lineTo(padX, railBot);
          ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
          ctx.fillRect(padX - 11, h * 0.5 - 24, 22, 48);
          ctx.strokeRect(padX - 11, h * 0.5 - 24, 22, 48);
          ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px sans-serif';
          ctx.fillText('R', padX, h * 0.5);

          // Moving rod position (wraps nicely inside rail visual)
          const rodFrac = 0.14 + (x % 9.0) / 9.0 * 0.74;
          const rx = padX + rodFrac * railW;
          ctx.strokeStyle = '#0d9488'; ctx.lineWidth = 7; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(rx, railTop - 8); ctx.lineTo(rx, railBot + 8); ctx.stroke();
          ctx.fillStyle = '#0f766e'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('ab (r)', rx, railTop - 22);

          // Animated current dots (v > 0 moving right in × field => current upward b->a, CCW)
          if (I > 0.05) {
            const phase = (extraState.t * Math.min(3.5, I * 0.6)) % 1;
            const loop = [
              { x1: rx, y1: railBot, x2: rx, y2: railTop },
              { x1: rx, y1: railTop, x2: padX, y2: railTop },
              { x1: padX, y1: railTop, x2: padX, y2: railBot },
              { x1: padX, y1: railBot, x2: rx, y2: railBot }
            ];
            ctx.fillStyle = '#e11d48';
            loop.forEach(seg => {
              const dx = seg.x1 + (seg.x2 - seg.x1) * phase;
              const dy = seg.y1 + (seg.y2 - seg.y1) * phase;
              ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill();
            });
          }

          if (extraState.showVectors) {
            const midY = (railTop + railBot) / 2;
            const fMax = Math.max(2, p.F, Famp);
            if (p.F > 0.05) drawArrow(ctx, rx, midY - 18, rx + Math.max(24, (p.F / fMax) * 62), midY - 18, '#e11d48', 2.6, `F外=${p.F.toFixed(1)}N`);
            if (Famp > 0.05) drawArrow(ctx, rx, midY + 18, rx - Math.max(22, (Famp / fMax) * 62), midY + 18, '#2563eb', 2.6, `F安=${Famp.toFixed(1)}N`);
            if (v > 0.05) drawArrow(ctx, rx, midY, rx + Math.max(22, Math.min(68, v * 8)), midY, '#0ea5e9', 2, `v=${v.toFixed(2)}`, true);
          }

          const nearTerm = isFinite(vm) && Math.abs(v - vm) < 0.08 && p.F > 0.05;
          setExtraBadge(nearTerm ? '已达收尾速度（匀速）' : (p.F > 0.05 ? '加速度减小 → 趋向收尾' : '纯安培力减速'),
            nearTerm ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-teal-50 border-teal-200 text-teal-800');
          setExtraReadouts([
            { label: '当前速度 v', value: `${v.toFixed(2)} m/s`, bg: 'bg-sky-50' },
            { label: '收尾速度 vₘ', value: isFinite(vm) ? `${vm.toFixed(2)} m/s` : '∞', bg: 'bg-emerald-50' },
            { label: '电动势 E=BLv', value: `${E.toFixed(2)} V` },
            { label: '感应电流 I', value: `${I.toFixed(2)} A`, bg: 'bg-rose-50' },
            { label: '安培力 F安', value: `${Famp.toFixed(2)} N`, bg: 'bg-blue-50' },
            { label: '累计焦耳热 Q', value: `${Q.toFixed(2)} J`, bg: 'bg-amber-50' }
          ]);
        }

        else if (id === 'emi_double_rod') {
          const mSum = p.m1 + p.m2;
          const mu = (p.m1 * p.m2) / mSum;
          const vCom = (p.m1 * p.v0) / mSum;
          const k = (p.B * p.B * p.L * p.L) / Math.max(0.2, p.Rsum);
          const tau = mu / Math.max(0.01, k);
          const qMax = 0.5 * mu * p.v0 * p.v0;

          const tNow = extraState.t % 7.0;
          const dv = p.v0 * Math.exp(-tNow / tau);
          const v1 = vCom + (p.m2 / mSum) * dv;
          const v2 = vCom - (p.m1 / mSum) * dv;
          const x1 = vCom * tNow + (p.m2 / mSum) * p.v0 * tau * (1 - Math.exp(-tNow / tau));
          const x2 = vCom * tNow - (p.m1 / mSum) * p.v0 * tau * (1 - Math.exp(-tNow / tau));
          const E = p.B * p.L * dv;
          const I = E / Math.max(0.2, p.Rsum);
          const Famp = p.B * I * p.L;
          const Q = qMax * (1 - Math.exp((-2 * tNow) / tau));

          const padX = 52, railTop = h * 0.28, railBot = h * 0.72;
          const railW = w - padX * 2;
          ctx.fillStyle = 'rgba(241,245,249,0.75)';
          ctx.fillRect(padX, railTop - 16, railW, railBot - railTop + 32);
          ctx.fillStyle = '#94a3b8'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (let mx = padX + 26; mx < padX + railW - 14; mx += 36) {
            for (let my = railTop + 18; my < railBot - 12; my += 34) ctx.fillText('×', mx, my);
          }
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(padX, railTop); ctx.lineTo(padX + railW, railTop);
          ctx.moveTo(padX, railBot); ctx.lineTo(padX + railW, railBot);
          ctx.stroke();

          const r1Pos = x1;
          const r2Pos = x2 + 2.6;
          const minPos = Math.min(r1Pos, r2Pos);
          const maxPos = Math.max(r1Pos, r2Pos);
          const visibleSpan = Math.max(16, (maxPos - minPos) + 5);
          const scale = (railW - 56) / visibleSpan;
          const xShift = minPos - 1.5;
          const r1x = padX + 26 + (r1Pos - xShift) * scale;
          const r2x = padX + 26 + (r2Pos - xShift) * scale;

          // Rod 1 (teal) & Rod 2 (indigo)
          ctx.strokeStyle = '#0d9488'; ctx.lineWidth = 7; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(r1x, railTop - 8); ctx.lineTo(r1x, railBot + 8); ctx.stroke();
          ctx.strokeStyle = '#4f46e5';
          ctx.beginPath(); ctx.moveTo(r2x, railTop - 8); ctx.lineTo(r2x, railBot + 8); ctx.stroke();
          ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
          ctx.fillStyle = '#0f766e'; ctx.fillText(`杆1 (${p.m1}kg)`, r1x, railTop - 22);
          ctx.fillStyle = '#4338ca'; ctx.fillText(`杆2 (${p.m2}kg)`, r2x, railTop - 22);

          if (extraState.showVectors) {
            const midY = (railTop + railBot) / 2;
            if (Famp > 0.08) {
              const fl = Math.max(22, Math.min(54, Famp * 6));
              drawArrow(ctx, r1x, midY + 18, r1x - fl, midY + 18, '#2563eb', 2.4, `F安₁`);
              drawArrow(ctx, r2x, midY + 18, r2x + fl, midY + 18, '#2563eb', 2.4, `F安₂`);
            }
            drawArrow(ctx, r1x, midY - 12, r1x + Math.max(18, v1 * 7.5), midY - 12, '#0ea5e9', 2, `v₁=${v1.toFixed(1)}`, true);
            if (v2 > 0.08) drawArrow(ctx, r2x, midY - 12, r2x + Math.max(18, v2 * 7.5), midY - 12, '#0ea5e9', 2, `v₂=${v2.toFixed(1)}`, true);
          }

          const synced = Math.abs(v1 - v2) < 0.08;
          if (synced) triggerExtraCritPause('drod_sync', '双杆已达共速');
          setExtraBadge(synced ? '已达共速（回路无电流）' : '动量守恒 · 杆1减速杆2加速',
            synced ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-teal-50 border-teal-200 text-teal-800');
          setExtraReadouts([
            { label: '杆1 速度 v₁', value: `${v1.toFixed(2)} m/s`, bg: 'bg-teal-50' },
            { label: '杆2 速度 v₂', value: `${v2.toFixed(2)} m/s`, bg: 'bg-indigo-50' },
            { label: '最终共速 v共', value: `${vCom.toFixed(2)} m/s`, bg: 'bg-emerald-50' },
            { label: '回路电流 I', value: `${I.toFixed(2)} A`, bg: 'bg-rose-50' },
            { label: '已产焦耳热 Q', value: `${Q.toFixed(2)} J`, bg: 'bg-amber-50' },
            { label: '总损失动能 ΔEk', value: `${qMax.toFixed(2)} J` }
          ]);
        }

        else if (id === 'emi_frame') {
          const bLeft = 2.0, bRight = bLeft + p.D;
          const k = (p.B * p.B * p.L * p.L) / Math.max(0.2, p.R);
          const tNow = extraState.t % 6.0;
          let x = 0, v = p.v0, Q = 0;
          const dtSim = 0.008;
          const steps = Math.floor(tNow / dtSim);
          const isCutting = (pos) => {
            const leftIn = pos >= bLeft && pos <= bRight;
            const rightIn = (pos + p.L) >= bLeft && (pos + p.L) <= bRight;
            return leftIn !== rightIn;
          };
          for (let i = 0; i < steps; i++) {
            if (isCutting(x) && v > 0) {
              const a = -(k * v) / p.m;
              v = Math.max(0, v + a * dtSim);
              Q += k * v * v * dtSim;
            }
            x += v * dtSim;
            if (x > bRight + p.L + 1.8) break;
          }
          const leftIn = x >= bLeft && x <= bRight;
          const rightIn = (x + p.L) >= bLeft && (x + p.L) <= bRight;
          const entering = !leftIn && rightIn;
          const exiting = leftIn && !rightIn;
          const insideAll = leftIn && rightIn;
          const active = (entering || exiting) && v > 0.02;
          const E = active ? p.B * p.L * v : 0;
          const I = active ? E / Math.max(0.2, p.R) : 0;
          const Famp = active ? p.B * I * p.L : 0;

          const worldW = bRight + p.L + 2.6;
          const scale = Math.min((w - 50) / worldW, (h - 90) / (p.L + 2.2));
          const x0 = 28, cy = h / 2;

          // B-field box
          ctx.fillStyle = 'rgba(241,245,249,0.85)';
          ctx.fillRect(x0 + bLeft * scale, 26, p.D * scale, h - 52);
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
          ctx.strokeRect(x0 + bLeft * scale, 26, p.D * scale, h - 52);
          ctx.setLineDash([]);
          ctx.fillStyle = '#94a3b8'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (let mx = x0 + bLeft * scale + 20; mx < x0 + bRight * scale - 10; mx += 32) {
            for (let my = 48; my < h - 42; my += 32) ctx.fillText('×', mx, my);
          }

          // Square frame
          const fx = x0 + x * scale, fw = p.L * scale, fy = cy - fw / 2;
          ctx.strokeStyle = entering ? '#059669' : exiting ? '#e11d48' : '#334155';
          ctx.lineWidth = 3.5;
          ctx.strokeRect(fx, fy, fw, fw);
          ctx.fillStyle = entering ? 'rgba(16,185,129,0.1)' : exiting ? 'rgba(225,29,72,0.1)' : 'rgba(51,65,85,0.05)';
          ctx.fillRect(fx, fy, fw, fw);
          ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(entering ? '逆时针 I' : exiting ? '顺时针 I' : insideAll ? 'Φ不变 I=0' : '磁场外', fx + fw / 2, fy + fw / 2);

          if (extraState.showVectors) {
            if (active) drawArrow(ctx, fx + fw / 2, cy + 16, fx + fw / 2 - Math.max(24, Math.min(60, Famp * 8)), cy + 16, '#2563eb', 2.5, `F安=${Famp.toFixed(1)}N`);
            if (v > 0.05) drawArrow(ctx, fx + fw / 2, cy - 16, fx + fw / 2 + Math.max(22, Math.min(64, v * 8)), cy - 16, '#0ea5e9', 2, `v=${v.toFixed(2)}`, true);
          }

          const stage = v < 0.05 ? '已停下' : entering ? '正在进入磁场（逆时针电流）' : exiting ? '正在穿出磁场（顺时针电流）' : insideAll ? '完全在磁场内（匀速无电流）' : '磁场外匀速';
          if (entering && x + p.L - bLeft < 0.08) triggerExtraCritPause('fr_in', '线框开始进入磁场');
          if (exiting && x + p.L - bRight < 0.08) triggerExtraCritPause('fr_out', '线框开始穿出磁场');
          setExtraBadge(stage, active ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-slate-100 border-slate-300 text-slate-700');
          setExtraReadouts([
            { label: '当前速度 v', value: `${v.toFixed(2)} m/s`, bg: 'bg-sky-50' },
            { label: '电动势 E=BLv', value: `${E.toFixed(2)} V` },
            { label: '感应电流 I', value: `${I.toFixed(2)} A`, bg: entering ? 'bg-emerald-50' : exiting ? 'bg-rose-50' : '' },
            { label: '安培力 F安', value: `${Famp.toFixed(2)} N`, bg: 'bg-blue-50' },
            { label: '累计焦耳热 Q', value: `${Q.toFixed(2)} J`, bg: 'bg-amber-50' },
            { label: '电流方向', value: entering ? '逆时针' : exiting ? '顺时针' : '无' }
          ]);
        }

        else if (id === 'mech_plank') {
          const g = 10;
          const dtSim = 0.005;
          const tNow = extraState.t % 5.5;
          let x1 = 0.25, v1 = p.v0, x2 = 0, v2 = 0, Q1 = 0, Q2 = 0;
          let fellOff = false, syncedAt = null;
          const steps = Math.floor(tNow / dtSim);
          for (let i = 0; i < steps; i++) {
            const f1Max = p.mu1 * p.m1 * g;
            const f2Max = p.mu2 * (p.m1 + p.m2) * g;
            const relV = v1 - v2;
            let a1 = 0, a2 = 0;
            if (!fellOff && Math.abs(relV) > 0.015) {
              const sgn = Math.sign(relV);
              const f1 = sgn * f1Max;
              a1 = -f1 / p.m1;
              const drive2 = f1;
              if (Math.abs(v2) > 0.01) {
                a2 = (drive2 - Math.sign(v2) * f2Max) / p.m2;
              } else if (Math.abs(drive2) > f2Max) {
                a2 = (drive2 - Math.sign(drive2) * f2Max) / p.m2;
              } else {
                a2 = 0;
              }
              Q1 += Math.abs(f1 * relV * dtSim);
            } else if (!fellOff) {
              if (syncedAt === null) syncedAt = i * dtSim;
              if (Math.abs(v2) > 0.01) {
                const aCom = -Math.sign(v2) * f2Max / (p.m1 + p.m2);
                a1 = aCom; a2 = aCom;
              } else {
                v1 = 0; v2 = 0;
              }
            } else {
              if (Math.abs(v1) > 0.01) a1 = -Math.sign(v1) * p.mu2 * g;
              else { v1 = 0; a1 = 0; }
              if (Math.abs(v2) > 0.01) a2 = -Math.sign(v2) * p.mu2 * g;
              else { v2 = 0; a2 = 0; }
            }
            if (!fellOff && Math.abs(v2) > 0.01) {
              Q2 += Math.abs(f2Max * v2 * dtSim);
            } else if (fellOff) {
              if (Math.abs(v2) > 0.01) Q2 += Math.abs(p.mu2 * p.m2 * g * v2 * dtSim);
              if (Math.abs(v1) > 0.01) Q2 += Math.abs(p.mu2 * p.m1 * g * v1 * dtSim);
            }
            const pv1 = v1, pv2 = v2;
            v1 += a1 * dtSim; v2 += a2 * dtSim;
            if (fellOff) {
              if (pv1 !== 0 && Math.sign(v1) !== Math.sign(pv1)) v1 = 0;
              if (pv2 !== 0 && Math.sign(v2) !== Math.sign(pv2)) v2 = 0;
            }
            if (!fellOff && Math.abs(v1 - v2) < 0.015 && syncedAt !== null) { v1 = v2; }
            x1 += v1 * dtSim; x2 += v2 * dtSim;
            if (!fellOff && (x1 - x2) > p.L) { fellOff = true; }
          }

          const relNow = v1 - v2;
          const sliding = !fellOff && Math.abs(relNow) > 0.02;
          const f1Val = sliding ? p.mu1 * p.m1 * g : 0;
          const f2Val = Math.abs(v2) > 0.02 ? p.mu2 * (fellOff ? p.m2 : (p.m1 + p.m2)) * g : 0;
          const relDist = Math.max(0, x1 - x2);

          const scale = Math.min(46, (w - 80) / (p.L + 7));
          const groundY = h * 0.72;
          const plankH = 20, blkW = 34, blkH = 28;
          const basePx = 42 - Math.max(0, x2 - 2.0) * scale;
          const plankX = basePx + x2 * scale;
          const plankW = p.L * scale;
          const blkX = basePx + x1 * scale;
          const blkY = fellOff ? groundY - blkH : groundY - plankH - blkH;

          // Ground
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(16, groundY); ctx.lineTo(w - 16, groundY); ctx.stroke();
          // Plank
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
          ctx.fillRect(plankX, groundY - plankH, plankW, plankH);
          ctx.strokeRect(plankX, groundY - plankH, plankW, plankH);
          ctx.fillStyle = '#92400e'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(`木板 m₂=${p.m2}kg (L=${p.L}m)`, plankX + plankW / 2, groundY - 6);
          // Block
          ctx.fillStyle = fellOff ? '#f43f5e' : '#4f46e5'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8;
          ctx.fillRect(blkX - blkW / 2, blkY, blkW, blkH);
          ctx.strokeRect(blkX - blkW / 2, blkY, blkW, blkH);
          ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif';
          ctx.fillText(`${p.m1}kg`, blkX, blkY + blkH / 2 + 3);

          if (extraState.showVectors) {
            if (sliding) {
              const fl = Math.max(22, Math.min(54, f1Val * 8));
              drawArrow(ctx, blkX, blkY + blkH / 2, blkX - Math.sign(relNow) * fl, blkY + blkH / 2, '#ea580c', 2.4, `f₁=${f1Val.toFixed(1)}N`);
              drawArrow(ctx, plankX + plankW * 0.5, groundY - plankH + 4, plankX + plankW * 0.5 + Math.sign(relNow) * fl, groundY - plankH + 4, '#ea580c', 2.2, `f₁'`);
            }
            if (f2Val > 0.05) {
              drawArrow(ctx, plankX + plankW * 0.35, groundY + 12, plankX + plankW * 0.35 - Math.sign(v2) * 34, groundY + 12, '#7c3aed', 2, `f₂=${f2Val.toFixed(1)}N`);
            }
            if (Math.abs(v1) > 0.05) drawArrow(ctx, blkX, blkY - 8, blkX + v1 * 8, blkY - 8, '#0ea5e9', 2, `v₁=${v1.toFixed(1)}`, true);
            if (Math.abs(v2) > 0.05) drawArrow(ctx, plankX + plankW / 2, groundY + 26, plankX + plankW / 2 + v2 * 8, groundY + 26, '#0284c7', 2, `v₂=${v2.toFixed(1)}`, true);
          }

          const status = fellOff ? '滑块已滑出木板!' : sliding ? '相对滑动中' : Math.abs(v1) < 0.05 ? '共同静止' : '已共速一起减速';
          if (fellOff) triggerExtraCritPause('plank_off', '滑块滑出木板');
          else if (!sliding && Math.abs(v1) > 0.05) triggerExtraCritPause('plank_sync', '滑块与木板已共速');
          setExtraBadge(status, fellOff ? 'bg-rose-50 border-rose-300 text-rose-700' : sliding ? 'bg-violet-50 border-violet-200 text-violet-800' : 'bg-emerald-50 border-emerald-300 text-emerald-700');
          setExtraReadouts([
            { label: '滑块速度 v₁', value: `${v1.toFixed(2)} m/s`, bg: 'bg-indigo-50' },
            { label: '木板速度 v₂', value: `${v2.toFixed(2)} m/s`, bg: 'bg-amber-50' },
            { label: '相对位移 Δs', value: `${Math.min(relDist, p.L).toFixed(2)} m` },
            { label: '块板摩擦热 Q₁', value: `${Q1.toFixed(2)} J`, bg: 'bg-orange-50' },
            { label: '板地摩擦热 Q₂', value: `${Q2.toFixed(2)} J` },
            { label: '状态判定', value: fellOff ? '滑出' : sliding ? '滑动' : '共速' }
          ]);
        }
      }

      // Wire Extra Lab buttons
      el('btnExtraBackHome').addEventListener('click', () => showView('home'));
      el('btnExtraPlay').addEventListener('click', () => { extraState.playing = !extraState.playing; updateExtraPlayUI(); });
      el('chkExtraVectors').addEventListener('change', (e) => {
        extraState.showVectors = e.target.checked;
        renderExtra();
      });
      document.querySelectorAll('#extraDynCircleBar [data-dyn]').forEach(btn => {
        btn.addEventListener('click', () => {
          extraState.params.dynMode = Number(btn.dataset.dyn);
          extraState.lastCritTag = null;
          renderExtra();
          const numInput = document.querySelector('#extraControls input[type="number"][data-key="dynMode"], #extraControls input[data-key="dynMode"]');
          if (numInput) numInput.value = extraState.params.dynMode;
        });
      });
      el('chkExtraAutoPause').addEventListener('change', (e) => {
        extraState.autoPause = e.target.checked;
        extraState.lastCritTag = null;
      });
      function triggerExtraCritPause(tag, msg) {
        if (!extraState.autoPause || !extraState.playing) return;
        if (extraState.lastCritTag === tag) return;
        extraState.lastCritTag = tag;
        extraState.playing = false;
        updateExtraPlayUI();
        showToast(`临界点暂停：${msg}`);
      }
      el('btnExtraRestart').addEventListener('click', () => { extraState.t = 0; extraState.lastCritTag = null; extraState.playing = true; updateExtraPlayUI(); renderExtra(); });
      const applyExtraSpeed = (val) => {
        const v = parseFloat(val);
        if (!Number.isNaN(v)) extraState.speed = Math.max(0.05, Math.min(5, v));
      };
      el('extraSpeedInput').addEventListener('input', (e) => applyExtraSpeed(e.target.value));
      el('extraSpeedInput').addEventListener('change', (e) => {
        applyExtraSpeed(e.target.value);
        e.target.value = extraState.speed;
      });
      el('btnExtraResetParams').addEventListener('click', () => enterExtraModel(extraState.modelId));
      el('btnExtraJumpParams').addEventListener('click', () => {
        el('extraRightPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });

      // Drive extra animation inside the single requestAnimationFrame loop
      const origTickExtra = tick;
      tick = function(ts) {
        if (extraState.lastTs === null) extraState.lastTs = ts;
        const dt = Math.min(0.05, (ts - extraState.lastTs) / 1000);
        extraState.lastTs = ts;
        if (!el('viewExtraLab').classList.contains('hidden') && extraState.playing) {
          extraState.t += dt * extraState.speed;
          renderExtra();
        }
        origTickExtra(ts);
      };

      window.addEventListener('resize', () => {
        if (!el('viewExtraLab').classList.contains('hidden')) renderExtra();
      });


      // ============================================================
      // 9. Brain Mode (脑洞模式): Pan/Zoom Camera + Dual-End Snapping Springs + Live Body Status
      //    Body + Surface (incl. Conveyor) + Field (E / B / Gravity) + Link (Dual-End Spring)
      // ============================================================
      const brainCanvas = document.getElementById('brainCanvas');
      const brainCtx = brainCanvas.getContext('2d');

      let brainNextId = 1;
      const brainState = {
        g: 10,
        playing: false,
        speed: 0.6,
        selectedId: null,
        drag: null,
        snapTarget: null, // { kind: 'body'|'surface_pt', id, part, x, y, label }
        cam: { x: 0, y: 0, zoom: 1.0 },
        entities: [],
        snapshot: null,
        t: 0,
        lastTs: null,
        lintOpen: false,
        showForces: true,
        smoothTrack: true,
        autoPause: false,
        chartOpen: false,
        events: [],
        history: {},
        lastEvT: -1,
        prevTrails: {},  // bodyId -> [{ x, y }] ghost comparison from previous run
        ripples: [],     // { x, y, r, maxR, alpha, color }
        welds: [],       // { aId, bId, dx, dy } persistent e=0 sticky bonds
        topdown: false,  // true = horizontal tabletop view (no screen-down gravity, friction f=μmg active)
        tableMu: 0,      // default tabletop kinetic friction coefficient in topdown mode
        alignGuides: [], // active Figma-style smart alignment & midpoint guide lines while dragging
        undoStack: [],
        redoStack: [],
        largeFont: false
      };
      window.__largeCanvasFont = false;
      function bf(px, weight = 'bold') {
        const s = brainState.largeFont ? Math.round(px * 1.32) : px;
        return `${weight} ${s}px sans-serif`;
      }
      function updateBrainUndoUI() {
        const u = el('btnBrainUndo'), r = el('btnBrainRedo');
        if (u) u.disabled = brainState.undoStack.length === 0;
        if (r) r.disabled = brainState.redoStack.length === 0;
      }
      function captureBrainEditorState() {
        return JSON.stringify({
          g: brainState.g,
          selectedId: brainState.selectedId,
          entities: brainState.entities.map(ent => ent.kind === 'body' ? { ...ent, trail: [] } : ent)
        });
      }
      function pushBrainUndo() {
        const snap = captureBrainEditorState();
        if (brainState.undoStack[brainState.undoStack.length - 1] === snap) return;
        brainState.undoStack.push(snap);
        if (brainState.undoStack.length > 40) brainState.undoStack.shift();
        brainState.redoStack = [];
        updateBrainUndoUI();
      }
      function restoreBrainEditorState(jsonStr) {
        const data = JSON.parse(jsonStr);
        brainState.playing = false;
        brainState.t = 0;
        brainState.g = typeof data.g === 'number' ? data.g : 10;
        brainState.entities = Array.isArray(data.entities) ? data.entities : [];
        brainState.selectedId = data.selectedId ?? null;
        brainState.events = [];
        brainState.history = {};
        brainState.ripples = [];
        brainState.welds = [];
        brainNextId = Math.max(brainNextId, 1, ...brainState.entities.map(e => (e.id || 0) + 1));
        brainState.snapshot = JSON.stringify(brainState.entities);
        if (el('btnBrainToggleG')) el('btnBrainToggleG').textContent = brainState.g > 0 ? 'g=10' : '无重力';
        updateBrainPlayUI(); renderBrainInspector(); updateBrainLint(); renderBrain(); renderBrainChart(); updateBrainUndoUI();
      }
      function brainUndo() {
        if (brainState.undoStack.length === 0) return;
        brainState.redoStack.push(captureBrainEditorState());
        restoreBrainEditorState(brainState.undoStack.pop());
        showToast('已撤销上一步');
      }
      function brainRedo() {
        if (brainState.redoStack.length === 0) return;
        brainState.undoStack.push(captureBrainEditorState());
        restoreBrainEditorState(brainState.redoStack.pop());
        showToast('已重做');
      }
      function stepBrainOneFrame() {
        if (brainState.playing) {
          brainState.playing = false;
          updateBrainPlayUI();
        } else if (brainState.t < 0.01) {
          saveBrainSnapshot();
        }
        stepBrainPhysics(0.04);
        brainState.ripples.forEach(rp => { rp.r += 0.04 * 2.4; rp.alpha -= 0.04 * 1.9; });
        brainState.ripples = brainState.ripples.filter(rp => rp.alpha > 0.04);
        updateBrainPlayUI();
        if (brainState.selectedId) renderBrainInspector();
        renderBrain();
        renderBrainChart();
      }

      const B_PX_PER_M = 46;
      const SNAP_RADIUS = 0.68; // meters

      function bWorldToPx(wx, wy) {
        const s = B_PX_PER_M * brainState.cam.zoom;
        return { x: wx * s + brainState.cam.x, y: wy * s + brainState.cam.y };
      }
      function bPxToWorld(px, py) {
        const s = B_PX_PER_M * brainState.cam.zoom;
        return { x: (px - brainState.cam.x) / s, y: (py - brainState.cam.y) / s };
      }

      function normalizeSpring(sp) {
        if (!sp.a) {
          sp.a = { type: 'free', x: sp.ax ?? 1, y: sp.ay ?? 1, bodyId: null };
        }
        if (!sp.b) {
          const bEnt = brainState.entities.find(e => e.id === sp.bodyId);
          sp.b = { type: bEnt ? 'body' : 'free', x: bEnt ? bEnt.x : (sp.a.x + 2), y: bEnt ? bEnt.y : sp.a.y, bodyId: bEnt ? bEnt.id : null };
        }
        return sp;
      }

      function getSpringEndPos(end) {
        if (end.type === 'body' && end.bodyId !== null) {
          const b = brainState.entities.find(e => e.kind === 'body' && e.id === end.bodyId);
          if (b) return { x: b.x, y: b.y, body: b };
        }
        return { x: end.x, y: end.y, body: null };
      }

      function bodyShape(b) {
        return b && b.shape === 'block' ? 'block' : 'ball';
      }

      function bodyHalfSize(b) {
        if (bodyShape(b) === 'block') {
          return { hw: Math.max(0.15, (b.w || 1.6) / 2), hh: Math.max(0.09, (b.h || 0.42) / 2) };
        }
        const r = Math.max(0.14, b.r || 0.34);
        return { hw: r, hh: r };
      }

      function normalizeRope(rp) {
        if (!rp.a) rp.a = { type: 'free', x: 5, y: 2, bodyId: null };
        if (!rp.b) rp.b = { type: 'free', x: 5, y: 4.5, bodyId: null };
        if (!(rp.L > 0.05)) rp.L = 2.4;
        return rp;
      }

      function loadBrainDemo() {
        brainState.g = 10;
        brainState.topdown = false;
        syncBrainEnvBtn();
        brainState.playing = false;
        brainState.t = 0;
        brainState.cam = { x: 0, y: 0, zoom: 1.0 };
        if (el('brainZoomLabel')) el('brainZoomLabel').textContent = '100%';
        brainNextId = 1;
        // Charged block sliding down a rough slope into horizontal E-field + dual-end spring on flat wall!
        const b1Id = brainNextId++;
        brainState.entities = [
          { id: brainNextId++, kind: 'surface', name: '粗糙斜面', x1: 1.0, y1: 2.0, x2: 5.5, y2: 5.6, mu: 0.12, beltSpeed: 0 },
          { id: brainNextId++, kind: 'surface', name: '水平轨道', x1: 5.5, y1: 5.6, x2: 12.6, y2: 5.6, mu: 0.05, beltSpeed: 0 },
          { id: brainNextId++, kind: 'field', fieldType: 'efield', name: '加速电场 E', x: 5.5, y: 2.8, w: 5.0, h: 3.3, Ex: 6, Ey: 0 },
          { id: b1Id, kind: 'body', name: '带电木块 A', x: 1.8, y: 2.15, vx: 0, vy: 0, mass: 2, massless: false, q: 1.0, r: 0.36, e: 0.85, color: '#3b82f6', trail: [], statusText: '静止 · 待释放', lastNetF: { x: 0, y: 0 } }
        ];
        brainState.selectedId = b1Id;
        brainState.snapshot = JSON.stringify(brainState.entities);
        updateBrainPlayUI();
        renderBrainInspector();
        brainState.events = [];
        brainState.history = {};
        brainState.lastEvT = -1;
        updateBrainLint();
        renderBrain();
        renderBrainChart();
      }

      function loadBrainTemplate(tpl) {
        brainState.playing = false;
        brainState.t = 0;
        brainState.welds = [];
        brainState.events = [];
        brainState.history = {};
        brainState.lastEvT = -1;
        brainState.cam = { x: 0, y: 0, zoom: 1.0 };
        if (el('brainZoomLabel')) el('brainZoomLabel').textContent = '100%';
        brainNextId = 1;
        if (tpl === 'slope_e') { loadBrainDemo(); return; }
        if (tpl === 'slope_hit') {
          brainState.g = 10;
          const b1 = brainNextId++, b2 = brainNextId++;
          brainState.entities = [
            { id: brainNextId++, kind: 'surface', name: '光滑斜面', x1: 1.0, y1: 2.0, x2: 5.0, y2: 5.4, mu: 0.0, beltSpeed: 0 },
            { id: brainNextId++, kind: 'surface', name: '水平轨道', x1: 5.0, y1: 5.4, x2: 12.8, y2: 5.4, mu: 0.03, beltSpeed: 0 },
            { id: b1, kind: 'body', name: '入射球 A', x: 1.6, y: 2.05, vx: 0, vy: 0, mass: 2, massless: false, q: 0, r: 0.36, e: 0.95, color: '#3b82f6', trail: [], statusText: '静止' },
            { id: b2, kind: 'body', name: '目标球 B', x: 7.4, y: 5.02, vx: 0, vy: 0, mass: 2, massless: false, q: 0, r: 0.36, e: 0.95, color: '#f59e0b', trail: [], statusText: '静止' }
          ];
          brainState.selectedId = b1;
        } else if (tpl === 'dual_spring') {
          brainState.g = 0;
          const b1 = brainNextId++, b2 = brainNextId++;
          brainState.entities = [
            { id: brainNextId++, kind: 'surface', name: '光滑平台', x1: 1.2, y1: 5.2, x2: 12.6, y2: 5.2, mu: 0.0, beltSpeed: 0 },
            { id: b1, kind: 'body', name: '滑块 A', x: 4.4, y: 4.8, vx: 4.2, vy: 0, mass: 2, massless: false, q: 0, r: 0.38, e: 0.9, color: '#3b82f6', trail: [], statusText: '静止' },
            { id: b2, kind: 'body', name: '滑块 B', x: 8.2, y: 4.8, vx: 0, vy: 0, mass: 2, massless: false, q: 0, r: 0.38, e: 0.9, color: '#10b981', trail: [], statusText: '静止' },
            { id: brainNextId++, kind: 'spring', name: '轻弹簧 AB', a: { type: 'body', bodyId: b1, x: 4.4, y: 4.8 }, b: { type: 'body', bodyId: b2, x: 8.2, y: 4.8 }, k: 22, l0: 3.4 }
          ];
          brainState.selectedId = b1;
        } else if (tpl === 'em_combo') {
          brainState.g = 0;
          const b1 = brainNextId++;
          brainState.entities = [
            { id: brainNextId++, kind: 'field', fieldType: 'bfield', name: '匀强磁场 B', x: 2.0, y: 1.4, w: 4.6, h: 5.2, B: 1.1 },
            { id: brainNextId++, kind: 'field', fieldType: 'efield', name: '偏转电场 E', x: 7.0, y: 1.4, w: 4.6, h: 5.2, Ex: 0, Ey: 5 },
            { id: b1, kind: 'body', name: '带电粒子 q', x: 2.3, y: 4.0, vx: 4.5, vy: 0, mass: 1, massless: false, q: 1.2, r: 0.3, e: 0.9, color: '#e11d48', trail: [], statusText: '静止' }
          ];
          brainState.selectedId = b1;
        } else if (tpl === 'plank_block') {
          brainState.g = 10;
          const plank = brainNextId++, blk = brainNextId++;
          brainState.entities = [
            { id: brainNextId++, kind: 'surface', name: '光滑地面', x1: 0.8, y1: 5.8, x2: 13.0, y2: 5.8, mu: 0.0, beltSpeed: 0 },
            { id: plank, kind: 'body', shape: 'block', name: '木板 B', x: 5.0, y: 5.57, vx: 0, vy: 0, mass: 3, massless: false, q: 0, w: 4.2, h: 0.46, mu: 0.3, e: 0.2, color: '#d97706', trail: [], statusText: '静止' },
            { id: blk, kind: 'body', shape: 'block', name: '滑块 A', x: 3.6, y: 5.10, vx: 5.0, vy: 0, mass: 1.5, massless: false, q: 0, w: 0.72, h: 0.48, mu: 0.3, e: 0.2, color: '#3b82f6', trail: [], statusText: '静止' }
          ];
          brainState.selectedId = plank;
        } else if (tpl === 'pendulum') {
          brainState.g = 10;
          const bob = brainNextId++;
          const ax = 6.6, ay = 1.6, L = 3.6;
          const rad = 42 * Math.PI / 180;
          const bx = ax + Math.sin(rad) * L, by = ay + Math.cos(rad) * L;
          brainState.entities = [
            { id: bob, kind: 'body', shape: 'ball', name: '摆球 A', x: bx, y: by, vx: 0, vy: 0, mass: 2, massless: false, q: 0, r: 0.36, e: 0.9, color: '#3b82f6', trail: [], statusText: '静止' },
            { id: brainNextId++, kind: 'rope', name: '轻绳', L, a: { type: 'free', bodyId: null, x: ax, y: ay }, b: { type: 'body', bodyId: bob, x: bx, y: by }, lastTension: 0 }
          ];
          brainState.selectedId = bob;
        }
        brainState.topdown = false;
        syncBrainEnvBtn();
        brainState.snapshot = JSON.stringify(brainState.entities);
        updateBrainPlayUI();
        renderBrainInspector();
        updateBrainLint();
        renderBrain();
        renderBrainChart();
      }

      function encodeBrainHash() {
        const payload = { g: brainState.g, topdown: !!brainState.topdown, tableMu: brainState.tableMu || 0, entities: brainState.entities.map(ent => ent.kind === 'body' ? { ...ent, trail: [] } : ent) };
        const json = JSON.stringify(payload);
        const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return '#brain=' + b64;
      }

      function tryLoadBrainHash() {
        const h = location.hash || '';
        if (!h.startsWith('#brain=')) return false;
        try {
          let b64 = h.slice(7).replace(/-/g, '+').replace(/_/g, '/');
          while (b64.length % 4) b64 += '=';
          const payload = JSON.parse(decodeURIComponent(escape(atob(b64))));
          if (payload && Array.isArray(payload.entities)) {
            brainState.g = typeof payload.g === 'number' ? payload.g : 10;
            brainState.topdown = !!payload.topdown;
            brainState.tableMu = typeof payload.tableMu === 'number' ? payload.tableMu : 0;
            brainState.entities = payload.entities;
            brainNextId = Math.max(1, ...payload.entities.map(e => (e.id || 0) + 1));
            brainState.selectedId = payload.entities[0]?.id || null;
            brainState.snapshot = JSON.stringify(brainState.entities);
            syncBrainEnvBtn();
            brainState.events = [];
            brainState.history = {};
            return true;
          }
        } catch (err) {
          console.warn('Invalid brain hash', err);
        }
        return false;
      }

      function recordBrainEvent(x, y, label, color) {
        if (brainState.t - brainState.lastEvT < 0.12) return;
        brainState.lastEvT = brainState.t;
        brainState.events.push({ x, y, label, t: brainState.t, color });
        if (brainState.events.length > 24) brainState.events.shift();
        if (brainState.autoPause && brainState.playing) {
          brainState.playing = false;
          updateBrainPlayUI();
          showToast(`临界点暂停：${label} (t=${brainState.t.toFixed(2)}s)`);
        }
      }

      function saveBrainSnapshot() {
        if (!brainState.playing && brainState.t < 0.01) {
          brainState.snapshot = JSON.stringify(brainState.entities.map(ent => ent.kind === 'body' ? { ...ent, trail: [], _arcState: {} } : ent));
        }
      }

      function updateBrainPlayUI() {
        el('brainPlayIcon').textContent = brainState.playing ? '⏸' : '▶';
        el('brainPlayLabel').textContent = brainState.playing ? '暂停' : '开始运行';
        el('btnBrainPlay').className = brainState.playing
          ? 'text-xs font-bold px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-md flex items-center gap-1.5 transition'
          : 'text-xs font-bold px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-md flex items-center gap-1.5 transition';
        el('brainStatusBadge').textContent = brainState.playing
          ? `运行 t=${brainState.t.toFixed(2)}s`
          : '编辑模式';
      }

      function computeBrainLint() {
        const bodies = brainState.entities.filter(e => e.kind === 'body');
        const surfaces = brainState.entities.filter(e => e.kind === 'surface');
        const fields = brainState.entities.filter(e => e.kind === 'field');
        const springs = brainState.entities.filter(e => e.kind === 'spring').map(normalizeSpring);
        const ropes = brainState.entities.filter(e => e.kind === 'rope').map(normalizeRope);
        const issues = [];

        if (bodies.length === 0) {
          issues.push({ level: 'warn', text: '画布上还没有物体（点击左侧“带电小球”或“木板/滑块”添加）' });
        }
        bodies.forEach(b => {
          if (b.massless) {
            issues.push({ level: 'warn', text: `${b.name} 勾选了“轻质(忽略质量)”：若受力不为零，仿真将按极小惯性处理` });
          } else if (!(b.mass > 0)) {
            issues.push({ level: 'err', text: `${b.name} 质量必须大于 0 或勾选轻质` });
          }
        });
        const hasEM = fields.some(f => f.fieldType === 'efield' || f.fieldType === 'bfield');
        if (hasEM && bodies.length > 0 && bodies.every(b => Math.abs(b.q || 0) < 1e-4)) {
          issues.push({ level: 'warn', text: '场景中存在电磁场，但所有物体带电量 q = 0（不会受电场/洛伦兹力）' });
        }
        springs.forEach(sp => {
          if (sp.a.type === 'free' && sp.b.type === 'free') {
            issues.push({ level: 'warn', text: `${sp.name} 两端都未吸附到物体上（拖动端点靠近物体可自动吸附）` });
          }
        });
        ropes.forEach(rp => {
          if (rp.a.type === 'free' && rp.b.type === 'free') {
            issues.push({ level: 'warn', text: `${rp.name} 两端都未连接到物体上（拖动端点靠近物体可自动吸附）` });
          }
        });
        if (bodies.length > 0 && surfaces.length === 0 && fields.length === 0 && brainState.g > 0) {
          issues.push({ level: 'info', text: '无轨道且有重力：物体将做自由落体/抛体运动' });
        }
        return issues;
      }

      function updateBrainLint() {
        const issues = computeBrainLint();
        const hasErr = issues.some(i => i.level === 'err');
        const hasWarn = issues.some(i => i.level === 'warn');
        const btn = el('btnBrainLint');
        const dot = el('brainLintDot');
        const txt = el('brainLintText');

        if (hasErr) {
          btn.className = 'text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition flex items-center gap-1 bg-rose-50 border-rose-300 text-rose-700';
          dot.textContent = '!'; txt.textContent = `${issues.length} 个阻塞问题`;
        } else if (hasWarn) {
          btn.className = 'text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition flex items-center gap-1 bg-amber-50 border-amber-300 text-amber-800';
          dot.textContent = '⚠'; txt.textContent = `${issues.length} 条提醒`;
        } else {
          btn.className = 'text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition flex items-center gap-1 bg-emerald-50 border-emerald-200 text-emerald-700';
          dot.textContent = '✓'; txt.textContent = '条件完整';
        }

        const drawer = el('brainLintDrawer');
        if (issues.length === 0) {
          drawer.innerHTML = '<div class="text-emerald-700 font-medium">✓ 所有物体、轨道和力场参数均已就绪，可以直接运行。</div>';
        } else {
          drawer.innerHTML = issues.map(i => {
            const cls = i.level === 'err' ? 'text-rose-700' : i.level === 'warn' ? 'text-amber-800' : 'text-slate-600';
            const icon = i.level === 'err' ? '●' : i.level === 'warn' ? '▲' : 'ℹ';
            return `<div class="${cls} flex items-center gap-1.5"><span>${icon}</span><span>${i.text}</span></div>`;
          }).join('');
        }
      }

      function areBodiesWelded(aId, bId) {
        if (!brainState.welds || brainState.welds.length === 0) return false;
        return brainState.welds.some(w => (w.aId === aId && w.bId === bId) || (w.aId === bId && w.bId === aId));
      }

      function addBrainWeld(a, b, dx, dy) {
        if (!brainState.welds) brainState.welds = [];
        if (areBodiesWelded(a.id, b.id)) return;
        brainState.welds.push({ aId: a.id, bId: b.id, dx, dy });
        const mxC = (a.x + b.x) / 2, myC = (a.y + b.y) / 2;
        recordBrainEvent(mxC, myC, `${a.name} 与 ${b.name} 粘连共速`, '#e11d48');
      }

      function enforceBrainWelds(bodies) {
        const welds = brainState.welds;
        if (!welds || welds.length === 0) return;
        const byId = new Map(bodies.map(b => [b.id, b]));
        // Build connected components via BFS
        const adj = new Map();
        for (const w of welds) {
          if (!byId.has(w.aId) || !byId.has(w.bId)) continue;
          if (!adj.has(w.aId)) adj.set(w.aId, []);
          if (!adj.has(w.bId)) adj.set(w.bId, []);
          adj.get(w.aId).push({ to: w.bId, dx: w.dx, dy: w.dy });
          adj.get(w.bId).push({ to: w.aId, dx: -w.dx, dy: -w.dy });
        }
        const visited = new Set();
        for (const startId of adj.keys()) {
          if (visited.has(startId)) continue;
          const relPos = new Map();
          relPos.set(startId, { ox: 0, oy: 0 });
          const queue = [startId];
          visited.add(startId);
          while (queue.length > 0) {
            const u = queue.shift();
            const base = relPos.get(u);
            for (const edge of adj.get(u) || []) {
              if (!visited.has(edge.to)) {
                visited.add(edge.to);
                relPos.set(edge.to, { ox: base.ox + edge.dx, oy: base.oy + edge.dy });
                queue.push(edge.to);
              }
            }
          }
          // Compute momentum-conserved COM velocity and anchor position
          let mSum = 0, vxSum = 0, vySum = 0, axSum = 0, aySum = 0;
          for (const [id, rp] of relPos.entries()) {
            const bd = byId.get(id);
            const m = bd.massless ? 0.08 : Math.max(0.05, bd.mass);
            mSum += m;
            vxSum += m * bd.vx;
            vySum += m * bd.vy;
            axSum += m * (bd.x - rp.ox);
            aySum += m * (bd.y - rp.oy);
          }
          if (mSum <= 1e-6) continue;
          const vxG = vxSum / mSum, vyG = vySum / mSum;
          const anchorX = axSum / mSum, anchorY = aySum / mSum;
          for (const [id, rp] of relPos.entries()) {
            const bd = byId.get(id);
            bd.vx = vxG;
            bd.vy = vyG;
            bd.x = anchorX + rp.ox;
            bd.y = anchorY + rp.oy;
          }
        }
      }

      function evalBrainForce(b, t) {
        const expr = (b.Fexpr || '').trim();
        if (!expr) return b.Fext || 0;
        try {
          const cleaned = expr.replace(/\^/g, '**').replace(/π/g, 'Math.PI');
          // Allow only safe math characters & identifiers
          if (/[^0-9a-zA-Z_+\-*/().?:<>=!\s,]/.test(cleaned)) return b.Fext || 0;
          const fn = new Function('t', 'sin', 'cos', 'tan', 'abs', 'sqrt', 'exp', 'max', 'min', 'pow', 'pi', `return (${cleaned});`);
          const v = fn(t, Math.sin, Math.cos, Math.tan, Math.abs, Math.sqrt, Math.exp, Math.max, Math.min, Math.pow, Math.PI);
          return (typeof v === 'number' && Number.isFinite(v)) ? v : (b.Fext || 0);
        } catch (err) {
          return b.Fext || 0;
        }
      }

      function arcSpanDeg(a1, a2) {
        const d = (((a2 - a1) % 360) + 360) % 360;
        return d === 0 ? 360 : d;
      }

      function isAngleInArc(deg, a1, a2) {
        const span = arcSpanDeg(a1, a2);
        if (span >= 359) return true;
        const n1 = ((a1 % 360) + 360) % 360;
        const n2 = ((a2 % 360) + 360) % 360;
        return n1 <= n2 ? (deg >= n1 - 5 && deg <= n2 + 5) : (deg >= n1 - 5 || deg <= n2 + 5);
      }

      function formatBrainForceSummary(b) {
        const fl = b.lastForces || [];
        if (fl.length === 0) return '受力：无显著外力';
        return '受力：' + fl.map(item => `${item.name}=${Math.hypot(item.fx, item.fy).toFixed(1)}N`).join(' · ');
      }

      // Compute instantaneous force breakdown for rendering (also works when paused / editing!)
      function computeBrainForceSnapshot() {
        const bodies = brainState.entities.filter(e => e.kind === 'body');
        const surfaces = brainState.entities.filter(e => e.kind === 'surface');
        const fields = brainState.entities.filter(e => e.kind === 'field');
        const springs = brainState.entities.filter(e => e.kind === 'spring').map(normalizeSpring);
        const ropes = brainState.entities.filter(e => e.kind === 'rope').map(normalizeRope);

        const extMap = new Map();
        const springMap = new Map();
        for (const b of bodies) {
          extMap.set(b.id, { fx: 0, fy: 0, list: [] });
          springMap.set(b.id, { fx: 0, fy: 0 });
        }

        for (const b of bodies) {
          const mEff = b.massless ? 0.08 : Math.max(0.05, b.mass);
          const rec = extMap.get(b.id);
          if (!brainState.topdown && Math.abs(brainState.g) > 1e-4) {
            const gy = mEff * brainState.g;
            rec.fy += gy;
            rec.list.push({ name: 'G', fx: 0, fy: gy, color: '#475569' });
          } else if (brainState.topdown) {
            const muT = (b.mu && b.mu > 0) ? b.mu : (brainState.tableMu || 0);
            const spdT = Math.hypot(b.vx, b.vy);
            if (muT > 1e-4 && spdT > 0.015) {
              const fT = muT * mEff * 10;
              const ftx = -fT * (b.vx / spdT);
              const fty = -fT * (b.vy / spdT);
              rec.fx += ftx;
              rec.fy += fty;
              rec.list.push({ name: 'f', fx: ftx, fy: fty, color: '#ea580c' });
            }
          }
          let fgx = 0, fgy = 0, fex = 0, fey = 0, fbx = 0, fby = 0;
          for (const f of fields) {
            if (f.fieldType === 'gravity') {
              const dx = f.x - b.x, dy = f.y - b.y;
              const r2 = dx * dx + dy * dy + 0.25;
              const r = Math.sqrt(r2);
              const mag = (f.GM * mEff) / r2;
              fgx += mag * (dx / r);
              fgy += mag * (dy / r);
            } else if (b.x >= f.x && b.x <= f.x + f.w && b.y >= f.y && b.y <= f.y + f.h) {
              if (f.fieldType === 'efield') {
                fex += (b.q || 0) * f.Ex;
                fey += (b.q || 0) * f.Ey;
              } else if (f.fieldType === 'bfield') {
                fbx += (b.q || 0) * b.vy * f.B;
                fby += -(b.q || 0) * b.vx * f.B;
              }
            }
          }
          if (Math.hypot(fgx, fgy) > 0.05) {
            rec.fx += fgx; rec.fy += fgy;
            rec.list.push({ name: 'Fg', fx: fgx, fy: fgy, color: '#d97706' });
          }
          if (Math.hypot(fex, fey) > 0.05) {
            rec.fx += fex; rec.fy += fey;
            rec.list.push({ name: 'Fe', fx: fex, fy: fey, color: '#e11d48' });
          }
          if (Math.hypot(fbx, fby) > 0.05) {
            rec.fx += fbx; rec.fy += fby;
            rec.list.push({ name: 'Fb', fx: fbx, fy: fby, color: '#2563eb' });
          }
          const fNowSnap = evalBrainForce(b, brainState.t);
          if (Math.abs(fNowSnap) > 0.01) {
            const fr = ((b.Fdeg || 0) * Math.PI) / 180;
            const fex2 = fNowSnap * Math.cos(fr), fey2 = -fNowSnap * Math.sin(fr);
            rec.fx += fex2; rec.fy += fey2;
            rec.list.push({ name: b.Fexpr ? 'F(t)' : 'F外', fx: fex2, fy: fey2, color: '#db2777' });
          }
        }

        for (const sp of springs) {
          const pa = getSpringEndPos(sp.a);
          const pb = getSpringEndPos(sp.b);
          const dx = pb.x - pa.x, dy = pb.y - pa.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 1e-4) continue;
          const fMag = sp.k * (dist - sp.l0);
          const ux = dx / dist, uy = dy / dist;
          if (pa.body) {
            springMap.get(pa.body.id).fx += fMag * ux;
            springMap.get(pa.body.id).fy += fMag * uy;
          }
          if (pb.body) {
            springMap.get(pb.body.id).fx -= fMag * ux;
            springMap.get(pb.body.id).fy -= fMag * uy;
          }
        }

        for (const b of bodies) {
          const rec = extMap.get(b.id);
          const sfRec = springMap.get(b.id);
          if (Math.hypot(sfRec.fx, sfRec.fy) > 0.05) {
            rec.fx += sfRec.fx; rec.fy += sfRec.fy;
            rec.list.push({ name: 'Fs', fx: sfRec.fx, fy: sfRec.fy, color: '#0d9488' });
          }

          let nxSum = 0, nySum = 0, fxFricSum = 0, fyFricSum = 0;
          let onSurface = false, onBelt = false;
          const hsB = bodyHalfSize(b);
          for (const sf of surfaces) {
            const sdx = sf.x2 - sf.x1, sdy = sf.y2 - sf.y1;
            const len2 = sdx * sdx + sdy * sdy;
            if (len2 < 1e-5) continue;
            const u = Math.max(0, Math.min(1, ((b.x - sf.x1) * sdx + (b.y - sf.y1) * sdy) / len2));
            const cx = sf.x1 + u * sdx, cy = sf.y1 + u * sdy;
            const nxRaw = b.x - cx, nyRaw = b.y - cy;
            const dist = Math.hypot(nxRaw, nyRaw);
            const nx = dist > 1e-6 ? nxRaw / dist : 0, ny = dist > 1e-6 ? nyRaw / dist : -1;
            const effR = bodyShape(b) === 'block' ? (Math.abs(nx) * hsB.hw + Math.abs(ny) * hsB.hh) : hsB.hh;
            if (dist <= effR + 0.08 && dist > 1e-6) {
              onSurface = true;
              if (Math.abs(sf.beltSpeed || 0) > 0.01) onBelt = true;
              const press = -(rec.fx * nx + rec.fy * ny);
              if (press > 0.01) {
                nxSum += press * nx;
                nySum += press * ny;
                const len = Math.sqrt(len2);
                const tx = sdx / len, ty = sdy / len;
                const vt = b.vx * tx + b.vy * ty;
                const vRel = vt - (sf.beltSpeed || 0);
                const mu = sf.mu || 0;
                if (mu > 1e-4) {
                  let ft = 0;
                  if (Math.abs(vRel) > 0.05) {
                    ft = -Math.sign(vRel) * mu * press;
                  } else {
                    const fDrive = rec.fx * tx + rec.fy * ty;
                    ft = -Math.sign(fDrive) * Math.min(Math.abs(fDrive), mu * press);
                  }
                  fxFricSum += ft * tx;
                  fyFricSum += ft * ty;
                }
              }
            }
          }
          if (Math.hypot(nxSum, nySum) > 0.05) {
            rec.list.push({ name: 'N', fx: nxSum, fy: nySum, color: '#7c3aed' });
          }
          if (Math.hypot(fxFricSum, fyFricSum) > 0.05) {
            rec.list.push({ name: 'f', fx: fxFricSum, fy: fyFricSum, color: '#ea580c' });
          }

          // Static rope tension preview while paused/editing
          for (const rp of ropes) {
            const pa = getSpringEndPos(rp.a), pb = getSpringEndPos(rp.b);
            const dx = pb.x - pa.x, dy = pb.y - pa.y;
            const dist = Math.hypot(dx, dy);
            if (dist < rp.L - 0.03 || dist < 1e-4) continue;
            const ux = dx / dist, uy = dy / dist;
            if (pa.body && pa.body.id === b.id) {
              const tOut = -(rec.fx * ux + rec.fy * uy);
              if (tOut > 0.05) rec.list.push({ name: 'T', fx: tOut * ux, fy: tOut * uy, color: '#b45309' });
            } else if (pb.body && pb.body.id === b.id) {
              const tOut = (rec.fx * ux + rec.fy * uy);
              if (tOut > 0.05) rec.list.push({ name: 'T', fx: -tOut * ux, fy: -tOut * uy, color: '#b45309' });
            }
          }
          b.lastForces = rec.list;
          if (!brainState.playing && brainState.t < 0.01) {
            const tags = [];
            if (onBelt) tags.push('传送带');
            else if (onSurface) tags.push('轨道接触');
            if (rec.list.some(x => x.name === 'Fe')) tags.push('电场受力');
            if (rec.list.some(x => x.name === 'Fb')) tags.push('磁场偏转');
            if (rec.list.some(x => x.name === 'Fs')) tags.push('弹簧牵引');
            if (rec.list.some(x => x.name === 'T')) tags.push('轻绳牵拉');
            if (rec.list.some(x => x.name === 'Fg')) tags.push('引力作用');
            if (tags.length === 0) tags.push('静止');
            b.statusText = tags.join(' + ');
          }
        }
      }

      // 4-Step Unified ECS Substep Solver with Live Per-Body Status Flags & Force Breakdown!
      function stepBrainPhysics(dtTotal) {
        const subSteps = 10;
        const dt = dtTotal / subSteps;
        const bodies = brainState.entities.filter(e => e.kind === 'body');
        const surfaces = brainState.entities.filter(e => e.kind === 'surface');
        const fields = brainState.entities.filter(e => e.kind === 'field');
        const springs = brainState.entities.filter(e => e.kind === 'spring').map(normalizeSpring);
        const ropes = brainState.entities.filter(e => e.kind === 'rope').map(normalizeRope);
        const ropeTAcc = new Map();
        for (const rp of ropes) ropeTAcc.set(rp.id, 0);
        const plankNMap = new Map();
        const plankFMap = new Map();

        for (const b of bodies) b._hadPlankFric = false;
        for (let st = 0; st < subSteps; st++) {
          for (const b of bodies) {
            plankNMap.set(b.id, { fx: 0, fy: 0 });
            plankFMap.set(b.id, { fx: 0, fy: 0 });
            b._onPlankNow = false;
          }
          const forces = new Map();
          const flags = new Map();
          const listMap = new Map();
          for (const b of bodies) {
            const mEff = b.massless ? 0.08 : Math.max(0.05, b.mass);
            let fx = 0, fy = mEff * brainState.g;
            const list = [];
            if (Math.abs(brainState.g) > 1e-4) list.push({ name: 'G', fx: 0, fy: mEff * brainState.g, color: '#475569' });
            let fgx = 0, fgy = 0, fex = 0, fey = 0, fbx = 0, fby = 0;
            const fl = { onSurface: false, onBelt: false, inE: false, inB: false, inG: false, onSpring: false };
            for (const f of fields) {
              if (f.fieldType === 'gravity') {
                const dx = f.x - b.x, dy = f.y - b.y;
                const r2 = dx * dx + dy * dy + 0.25;
                const r = Math.sqrt(r2);
                const mag = (f.GM * mEff) / r2;
                fgx += mag * (dx / r);
                fgy += mag * (dy / r);
                fl.inG = true;
              } else if (b.x >= f.x && b.x <= f.x + f.w && b.y >= f.y && b.y <= f.y + f.h) {
                if (f.fieldType === 'efield') {
                  fex += (b.q || 0) * f.Ex;
                  fey += (b.q || 0) * f.Ey;
                  if (Math.abs(b.q || 0) > 1e-4) fl.inE = true;
                } else if (f.fieldType === 'bfield') {
                  fbx += (b.q || 0) * b.vy * f.B;
                  fby += -(b.q || 0) * b.vx * f.B;
                  if (Math.abs(b.q || 0) > 1e-4) fl.inB = true;
                }
              }
            }
            let fExtX = 0, fExtY = 0;
            const fNowStep = evalBrainForce(b, brainState.t + st * dt);
            if (Math.abs(fNowStep) > 0.01) {
              const fr = ((b.Fdeg || 0) * Math.PI) / 180;
              fExtX = fNowStep * Math.cos(fr);
              fExtY = -fNowStep * Math.sin(fr);
            }
            fx += fgx + fex + fbx + fExtX;
            fy += fgy + fey + fby + fExtY;
            if (Math.hypot(fExtX, fExtY) > 0.05) list.push({ name: b.Fexpr ? 'F(t)' : 'F外', fx: fExtX, fy: fExtY, color: '#db2777' });
            if (Math.hypot(fgx, fgy) > 0.05) list.push({ name: 'Fg', fx: fgx, fy: fgy, color: '#d97706' });
            if (Math.hypot(fex, fey) > 0.05) list.push({ name: 'Fe', fx: fex, fy: fey, color: '#e11d48' });
            if (Math.hypot(fbx, fby) > 0.05) list.push({ name: 'Fb', fx: fbx, fy: fby, color: '#2563eb' });
            forces.set(b.id, { fx, fy, mEff, spFx: 0, spFy: 0 });
            flags.set(b.id, fl);
            listMap.set(b.id, list);
          }

          // Dual-End Springs!
          for (const sp of springs) {
            const pa = getSpringEndPos(sp.a);
            const pb = getSpringEndPos(sp.b);
            const dx = pb.x - pa.x, dy = pb.y - pa.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 1e-4) continue;
            const fMag = sp.k * (dist - sp.l0);
            const ux = dx / dist, uy = dy / dist;
            if (pa.body) {
              const rec = forces.get(pa.body.id);
              rec.fx += fMag * ux; rec.fy += fMag * uy;
              rec.spFx += fMag * ux; rec.spFy += fMag * uy;
              flags.get(pa.body.id).onSpring = true;
            }
            if (pb.body) {
              const rec = forces.get(pb.body.id);
              rec.fx -= fMag * ux; rec.fy -= fMag * uy;
              rec.spFx -= fMag * ux; rec.spFy -= fMag * uy;
              flags.get(pb.body.id).onSpring = true;
            }
          }

          // Integrate & resolve surface contacts
          for (const b of bodies) {
            const rec = forces.get(b.id);
            const fl = flags.get(b.id);
            const list = listMap.get(b.id);
            if (Math.hypot(rec.spFx, rec.spFy) > 0.05) {
              list.push({ name: 'Fs', fx: rec.spFx, fy: rec.spFy, color: '#0d9488' });
            }

            const _pvx = b.vx, _pvy = b.vy;
            b.vx += (rec.fx / rec.mEff) * dt;
            b.vy += (rec.fy / rec.mEff) * dt;
            if (brainState.topdown) {
              const muT = (b.mu && b.mu > 0) ? b.mu : (brainState.tableMu || 0);
              if (muT > 1e-4 && Math.hypot(b.vx, b.vy) < 0.03 && (_pvx * b.vx + _pvy * b.vy) <= 0) {
                b.vx = 0; b.vy = 0;
              }
            }
            b.x += b.vx * dt;
            b.y += b.vy * dt;

            let nxSum = 0, nySum = 0, fxFricSum = 0, fyFricSum = 0;
            const hsB = bodyHalfSize(b);
            for (const sf of surfaces) {
              const sdx = sf.x2 - sf.x1, sdy = sf.y2 - sf.y1;
              const len2 = sdx * sdx + sdy * sdy;
              if (len2 < 1e-5) continue;
              const u = Math.max(0, Math.min(1, ((b.x - sf.x1) * sdx + (b.y - sf.y1) * sdy) / len2));
              const cx = sf.x1 + u * sdx, cy = sf.y1 + u * sdy;
              const nxRaw = b.x - cx, nyRaw = b.y - cy;
              const dist = Math.hypot(nxRaw, nyRaw);
              const nx = dist > 1e-6 ? nxRaw / dist : 0, ny = dist > 1e-6 ? nyRaw / dist : -1;
              const effR = bodyShape(b) === 'block' ? (Math.abs(nx) * hsB.hw + Math.abs(ny) * hsB.hh) : hsB.hh;
              if (dist < effR && dist > 1e-6) {
                fl.onSurface = true;
                if (Math.abs(sf.beltSpeed || 0) > 0.01) fl.onBelt = true;
                b.x += nx * (effR - dist);
                b.y += ny * (effR - dist);
                const vn = b.vx * nx + b.vy * ny;
                const press = Math.max(0, -(rec.fx * nx + rec.fy * ny));
                nxSum += press * nx;
                nySum += press * ny;
                const len = Math.sqrt(len2);
                const tx = sdx / len, ty = sdy / len;
                if (vn < 0) {
                  if (brainState.smoothTrack) {
                    // Only redirect full speed when actually switching from a DIFFERENT connected surface at a corner!
                    // Never convert downward gravity (vy) into horizontal drift on a resting horizontal track.
                    const switchedSurf = b._lastSurfId != null && b._lastSurfId !== sf.id;
                    const vtRaw = b.vx * tx + b.vy * ty;
                    if (switchedSurf && Math.abs(vtRaw) > 0.08) {
                      const spdBefore = Math.hypot(b.vx, b.vy);
                      const sgnT = Math.sign(vtRaw);
                      b.vx = sgnT * spdBefore * tx;
                      b.vy = sgnT * spdBefore * ty;
                    } else {
                      b.vx -= vn * nx;
                      b.vy -= vn * ny;
                    }
                  } else {
                    const jn = -(1 + (b.e || 0)) * vn;
                    b.vx += jn * nx;
                    b.vy += jn * ny;
                  }
                }
                // Deadband tiny numerical drift only when resting with NO tangential drive & NO plank friction
                const fDriveNow = Math.abs(rec.fx * tx + rec.fy * ty);
                if (!b._hadPlankFric && Math.hypot(b.vx, b.vy) < 0.008 && fDriveNow < 0.05 && Math.abs(sf.beltSpeed || 0) < 0.01) {
                  b.vx = 0; b.vy = 0;
                }
                b._curSurfId = sf.id;
                const vt = b.vx * tx + b.vy * ty;
                const vRel = vt - (sf.beltSpeed || 0);
                const mu = sf.mu || 0;
                if (mu > 1e-4 && press > 0.01) {
                  const fMaxDv = mu * press * dt / rec.mEff;
                  if (vn < 0 || dist <= effR + 0.01) {
                    const dv = Math.abs(vRel) <= fMaxDv + 1e-4 ? -vRel : -Math.sign(vRel) * fMaxDv;
                    b.vx += dv * tx;
                    b.vy += dv * ty;
                  }
                  const ft = Math.abs(vRel) > 0.05
                    ? -Math.sign(vRel) * mu * press
                    : -Math.sign(rec.fx * tx + rec.fy * ty) * Math.min(Math.abs(rec.fx * tx + rec.fy * ty), mu * press);
                  fxFricSum += ft * tx;
                  fyFricSum += ft * ty;
                }
              }
            }

            // Circular Arc Track: inner (单内壁) / outer (单外壁/拱桥) / tube (双壁细圆管)
            if (brainState.t <= dt * 2) { b._arcState = {}; }
            for (const arc of brainState.entities.filter(e => e.kind === 'arc')) {
              const mode = arc.mode || 'inner';
              const dx = b.x - arc.cx, dy = b.y - arc.cy;
              const d = Math.hypot(dx, dy);
              if (d < 1e-4) continue;
              const angRad = Math.atan2(-dy, dx);
              let deg = (angRad * 180) / Math.PI;
              if (deg < 0) deg += 360;
              if (!isAngleInArc(deg, arc.a1, arc.a2)) continue;
              if (arc.exitAfterOneTurn) {
                if (!b._arcState) b._arcState = {};
                const aSt = b._arcState[arc.id];
                if (aSt && aSt.exited) continue;
              }
              const br = bodyHalfSize(b).hh;
              const ux = dx / d, uy = dy / d; // radially outward

              if (mode === 'tube') {
                // Double-wall circular tube centered at arc.R with total width tubeW (>= 2*br)
                const tubeW = Math.max(2 * br, arc.tubeW || (2 * br + 0.06));
                const halfW = tubeW / 2;
                const tight = (tubeW - 2 * br) <= 0.04;
                const rOutLimit = arc.R + halfW - br;
                const rInLimit = Math.max(0.15, arc.R - halfW + br);
                const bandPad = Math.max(0.55, halfW + br + 0.35);
                if (d < arc.R - bandPad || d > arc.R + bandPad) continue;

                const vRad = b.vx * ux + b.vy * uy;
                const vt = -b.vx * uy + b.vy * ux;
                // Centripetal equation along tube centerline: N_out = m*v^2/R - F_radial_out
                const fRadOut = rec.fx * ux + rec.fy * uy;
                const nInwardNeed = (rec.mEff * vt * vt) / Math.max(0.2, arc.R) - fRadOut;

                let hit = false, nx = 0, ny = 0, nMag = 0;
                if (tight || d >= rOutLimit) {
                  hit = true;
                  b.x = arc.cx + ux * (tight ? arc.R : rOutLimit);
                  b.y = arc.cy + uy * (tight ? arc.R : rOutLimit);
                  if (tight) {
                    b.vx -= vRad * ux; b.vy -= vRad * uy;
                    nx = nInwardNeed >= 0 ? -ux : ux;
                    ny = nInwardNeed >= 0 ? -uy : uy;
                    nMag = Math.abs(nInwardNeed);
                  } else {
                    nx = -ux; ny = -uy;
                    if (vRad > 0) { b.vx -= vRad * ux; b.vy -= vRad * uy; }
                    nMag = Math.max(0, nInwardNeed);
                  }
                } else if (d <= rInLimit) {
                  hit = true;
                  b.x = arc.cx + ux * rInLimit;
                  b.y = arc.cy + uy * rInLimit;
                  nx = ux; ny = uy;
                  if (vRad < 0) { b.vx -= vRad * ux; b.vy -= vRad * uy; }
                  nMag = Math.max(0, -nInwardNeed);
                }
                if (hit) {
                  fl.onSurface = true;
                  nxSum += nMag * nx; nySum += nMag * ny;
                  if ((arc.mu || 0) > 1e-4 && nMag > 0.01 && Math.abs(vt) > 0.03) {
                    const tx = -uy, ty = ux;
                    const fMaxDv = arc.mu * nMag * dt / rec.mEff;
                    const dv = Math.abs(vt) <= fMaxDv ? -vt : -Math.sign(vt) * fMaxDv;
                    b.vx += dv * tx; b.vy += dv * ty;
                  }
                  b._curSurfId = arc.id;
                }
              } else if (mode === 'outer') {
                // Single convex outer wall (e.g. arch bridge / inner ring exterior)
                const minR = arc.R + br;
                const outerBand = b._lastSurfId === arc.id ? Math.max(0.18, br * 0.6) : Math.max(0.14, br * 0.45);
                if (d <= minR && d >= arc.R - outerBand) {
                  fl.onSurface = true;
                  const nx = ux, ny = uy;
                  b.x = arc.cx + ux * minR;
                  b.y = arc.cy + uy * minR;
                  const vn = b.vx * nx + b.vy * ny;
                  const vt = -b.vx * uy + b.vy * ux;
                  const press = Math.max(0, -(rec.fx * nx + rec.fy * ny) - (rec.mEff * vt * vt) / Math.max(0.2, arc.R));
                  nxSum += press * nx; nySum += press * ny;
                  if (vn < 0) { b.vx -= vn * nx; b.vy -= vn * ny; }
                  if ((arc.mu || 0) > 1e-4 && press > 0.01 && Math.abs(vt) > 0.03) {
                    const tx = -uy, ty = ux;
                    const fMaxDv = arc.mu * press * dt / rec.mEff;
                    const dv = Math.abs(vt) <= fMaxDv ? -vt : -Math.sign(vt) * fMaxDv;
                    b.vx += dv * tx; b.vy += dv * ty;
                  }
                  b._curSurfId = arc.id;
                }
              } else {
                // Default: single concave inner wall
                const maxR = arc.R - br;
                const vRadNow = b.vx * ux + b.vy * uy;
                const ridingThisArc = b._lastSurfId === arc.id;
                // A concave inner wall can only catch a ball moving OUTWARD (vRad >= 0).
                // Ignore balls approaching from outside (vRad < 0) so horizontal entry at the
                // bottom tangent point (cx, cy+R) rolls straight to x=cx before climbing smoothly!
                if (!ridingThisArc && vRadNow < 0) continue;
                const innerOuterTol = ridingThisArc ? Math.max(0.25, br * 0.7) : Math.max(0.06, br * 0.2);
                if (d >= maxR && d <= arc.R + innerOuterTol) {
                  fl.onSurface = true;
                  const nx = -ux, ny = -uy;
                  b.x = arc.cx + ux * maxR;
                  b.y = arc.cy + uy * maxR;
                  const vn = b.vx * nx + b.vy * ny;
                  const press = Math.max(0, -(rec.fx * nx + rec.fy * ny) + (rec.mEff * (b.vx * b.vx + b.vy * b.vy)) / Math.max(0.2, arc.R));
                  nxSum += press * nx; nySum += press * ny;
                  if (vn < 0) { b.vx -= vn * nx; b.vy -= vn * ny; }
                  const tx = -ny, ty = nx;
                  const vt = b.vx * tx + b.vy * ty;
                  if ((arc.mu || 0) > 1e-4 && press > 0.01 && Math.abs(vt) > 0.03) {
                    const fMaxDv = arc.mu * press * dt / rec.mEff;
                    const dv = Math.abs(vt) <= fMaxDv ? -vt : -Math.sign(vt) * fMaxDv;
                    b.vx += dv * tx; b.vy += dv * ty;
                  }
                  b._curSurfId = arc.id;
                }
              }
              // Track cumulative angular sweep when exitAfterOneTurn is enabled
              if (arc.exitAfterOneTurn && b._curSurfId === arc.id && arcSpanDeg(arc.a1, arc.a2) >= 350) {
                if (!b._arcState) b._arcState = {};
                let aSt = b._arcState[arc.id];
                if (!aSt) { aSt = { prevAng: angRad, accum: 0, exited: false }; b._arcState[arc.id] = aSt; }
                let dAng = angRad - aSt.prevAng;
                while (dAng > Math.PI) dAng -= 2 * Math.PI;
                while (dAng < -Math.PI) dAng += 2 * Math.PI;
                aSt.accum += dAng;
                aSt.prevAng = angRad;
                // Trigger clean tangential exit once ~1 full turn completes near bottom tangent
                const nearBottom = dy > arc.R * 0.55 && Math.abs(dx) <= Math.max(0.55, br * 1.6);
                if (!aSt.exited && Math.abs(aSt.accum) >= (335 * Math.PI) / 180 && nearBottom) {
                  aSt.exited = true;
                  b._curSurfId = null;
                  b._lastSurfId = null;
                  // Keep purely horizontal tangential speed if near bottom
                  const spdExit = Math.hypot(b.vx, b.vy);
                  b.vx = (aSt.accum >= 0 ? 1 : -1) * spdExit;
                  b.vy = 0;
                  b.y = arc.cy + arc.R - br;
                  recordBrainEvent(b.x, b.y, `${b.name} 绕满一圈，切向出轨`, '#0d9488');
                }
              }
            }
            b._lastSurfId = fl.onSurface ? (b._curSurfId ?? null) : null;
            b._curSurfId = null;
            b._onSurfacePrev = fl.onSurface;
            if (st === subSteps - 1) {
              if (Math.hypot(nxSum, nySum) > 0.05) list.push({ name: 'N', fx: nxSum, fy: nySum, color: '#7c3aed' });
              if (Math.hypot(fxFricSum, fyFricSum) > 0.05) list.push({ name: 'f', fx: fxFricSum, fy: fyFricSum, color: '#ea580c' });
              b.lastForces = list;
              b.lastNetF = { x: rec.fx + nxSum + fxFricSum, y: rec.fy + nySum + fyFricSum };
              const spd = Math.hypot(b.vx, b.vy);
              const tags = [];
              if (fl.onBelt) tags.push('传送带');
              else if (fl.onSurface) tags.push('轨道滑动');
              if (fl.inE) tags.push('电场受力');
              if (fl.inB) tags.push('磁场偏转');
              if (fl.onSpring) tags.push('弹簧牵引');
              if (fl.inG) tags.push('引力作用');
              if (tags.length === 0) tags.push(spd < 0.08 ? '静止' : (brainState.g > 0 ? '自由/抛体' : '匀速运动'));
              b.statusText = tags.join(' + ');
            }
          }
          enforceBrainWelds(bodies);

          // Block-on-plank vertical stacking + equal-and-opposite friction inside substep
          for (let i = 0; i < bodies.length; i++) {
            for (let j = i + 1; j < bodies.length; j++) {
              const a = bodies[i], b = bodies[j];
              if (bodyShape(a) !== 'block' && bodyShape(b) !== 'block') continue;
              const ha = bodyHalfSize(a), hb = bodyHalfSize(b);
              const dx = b.x - a.x, dy = b.y - a.y;
              const ox = (ha.hw + hb.hw) - Math.abs(dx);
              const oy = (ha.hh + hb.hh) - Math.abs(dy);
              if (ox > 0 && oy > 0 && oy <= ox) {
                const upper = a.y < b.y ? a : b;
                const lower = a.y < b.y ? b : a;
                const mU = upper.massless ? 0.08 : Math.max(0.05, upper.mass);
                const mL = lower.massless ? 0.08 : Math.max(0.05, lower.mass);
                const invSum = 1 / mU + 1 / mL;
                if (lower._onSurfacePrev) {
                  upper.y -= oy;
                } else {
                  upper.y -= oy * ((1 / mU) / invSum);
                  lower.y += oy * ((1 / mL) / invSum);
                }
                const relVy = upper.vy - lower.vy;
                if (relVy > 0) {
                  const eV = brainState.smoothTrack ? 0 : 0.25;
                  const jn = (-(1 + eV) * relVy) / (lower._onSurfacePrev ? (1 / mU) : invSum);
                  upper.vy += jn / mU;
                  if (!lower._onSurfacePrev) lower.vy -= jn / mL;
                }
                const nVal = Math.max(0, mU * Math.max(0, brainState.g));
                const nRecU = plankNMap.get(upper.id);
                const nRecL = plankNMap.get(lower.id);
                nRecU.fy -= nVal;
                if (!lower._onSurfacePrev) nRecL.fy += nVal;
                upper._onSurfacePrev = true;
                upper._onPlankNow = true;
                const muPair = Math.max(0, (lower.mu !== undefined ? lower.mu : (bodyShape(lower) === 'block' ? 0.25 : 0)));
                if (muPair > 1e-4 && nVal > 0.01) {
                  const vRelX = upper.vx - lower.vx;
                  const jMax = muPair * nVal * dt;
                  const jStop = Math.abs(vRelX) / invSum;
                  const jF = Math.min(jMax, jStop);
                  if (Math.abs(vRelX) > 1e-4) {
                    const sgn = Math.sign(vRelX);
                    upper.vx -= sgn * (jF / mU);
                    lower.vx += sgn * (jF / mL);
                    upper._hadPlankFric = true;
                    lower._hadPlankFric = true;
                    const fMag = Math.abs(vRelX) > 0.04 ? (muPair * nVal) : (jF / dt);
                    plankFMap.get(upper.id).fx -= sgn * fMag;
                    plankFMap.get(lower.id).fx += sgn * fMag;
                  }
                }
              }
            }
          }

          // Inextensible light rope constraints (2 iterations for crisp tightness)
          for (let iter = 0; iter < 2; iter++) {
            for (const rp of ropes) {
              const pa = getSpringEndPos(rp.a), pb = getSpringEndPos(rp.b);
              const dx = pb.x - pa.x, dy = pb.y - pa.y;
              const dist = Math.hypot(dx, dy);
              if (dist > rp.L && dist > 1e-4) {
                const ux = dx / dist, uy = dy / dist;
                const mA = pa.body ? (pa.body.massless ? 0.08 : Math.max(0.05, pa.body.mass)) : Infinity;
                const mB = pb.body ? (pb.body.massless ? 0.08 : Math.max(0.05, pb.body.mass)) : Infinity;
                const invA = pa.body ? 1 / mA : 0;
                const invB = pb.body ? 1 / mB : 0;
                const invSum = invA + invB;
                if (invSum <= 0) continue;
                const corr = dist - rp.L;
                if (pa.body) { pa.body.x += ux * corr * (invA / invSum); pa.body.y += uy * corr * (invA / invSum); }
                if (pb.body) { pb.body.x -= ux * corr * (invB / invSum); pb.body.y -= uy * corr * (invB / invSum); }
                const rvx = (pb.body ? pb.body.vx : 0) - (pa.body ? pa.body.vx : 0);
                const rvy = (pb.body ? pb.body.vy : 0) - (pa.body ? pa.body.vy : 0);
                const velAlong = rvx * ux + rvy * uy;
                if (velAlong > 0) {
                  const jImp = velAlong / invSum;
                  if (pa.body) { pa.body.vx += (jImp / mA) * ux; pa.body.vy += (jImp / mA) * uy; }
                  if (pb.body) { pb.body.vx -= (jImp / mB) * ux; pb.body.vy -= (jImp / mB) * uy; }
                  if (iter === 0) ropeTAcc.set(rp.id, (ropeTAcc.get(rp.id) || 0) + jImp / dt);
                }
              }
            }
          }
        }

        // Attach smoothed rope tension & plank-block forces to lastForces for rendering
        for (const rp of ropes) {
          const tAvg = (ropeTAcc.get(rp.id) || 0) / subSteps;
          rp.lastTension = (rp.lastTension || 0) * 0.55 + tAvg * 0.45;
          const pa = getSpringEndPos(rp.a), pb = getSpringEndPos(rp.b);
          const dx = pb.x - pa.x, dy = pb.y - pa.y;
          const dist = Math.hypot(dx, dy);
          if (dist > rp.L - 0.04 && dist > 1e-4 && rp.lastTension > 0.08) {
            const ux = dx / dist, uy = dy / dist;
            if (pa.body) {
              if (!pa.body.lastForces) pa.body.lastForces = [];
              pa.body.lastForces.push({ name: 'T', fx: rp.lastTension * ux, fy: rp.lastTension * uy, color: '#b45309' });
              if (!pa.body.statusText?.includes('轻绳')) pa.body.statusText = (pa.body.statusText ? pa.body.statusText + ' + ' : '') + '轻绳牵拉';
            }
            if (pb.body) {
              if (!pb.body.lastForces) pb.body.lastForces = [];
              pb.body.lastForces.push({ name: 'T', fx: -rp.lastTension * ux, fy: -rp.lastTension * uy, color: '#b45309' });
              if (!pb.body.statusText?.includes('轻绳')) pb.body.statusText = (pb.body.statusText ? pb.body.statusText + ' + ' : '') + '轻绳牵拉';
            }
          } else {
            rp.lastTension = 0;
          }
        }
        enforceBrainWelds(bodies);
        for (const b of bodies) {
          const pn = plankNMap.get(b.id), pf = plankFMap.get(b.id);
          if (pn && Math.hypot(pn.fx, pn.fy) > 0.05) {
            if (!b.lastForces) b.lastForces = [];
            if (!b.lastForces.some(x => x.name === 'N')) b.lastForces.push({ name: 'N', fx: pn.fx, fy: pn.fy, color: '#7c3aed' });
          }
          if (pf && Math.hypot(pf.fx, pf.fy) > 0.05) {
            if (!b.lastForces) b.lastForces = [];
            b.lastForces.push({ name: 'f', fx: pf.fx, fy: pf.fy, color: '#ea580c' });
          }
          if (b._onPlankNow && (!b.statusText || b.statusText.includes('自由/抛体') || b.statusText.includes('静止'))) {
            b.statusText = '木板滑动';
          }
        }

        // Body-to-body 2D elastic/inelastic collision!
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i], b = bodies[j];
            if (areBodiesWelded(a.id, b.id)) continue;
            const isBlockPair = bodyShape(a) === 'block' || bodyShape(b) === 'block';
            if (isBlockPair) {
              const ha = bodyHalfSize(a), hb = bodyHalfSize(b);
              const dx = b.x - a.x, dy = b.y - a.y;
              const ox = (ha.hw + hb.hw) - Math.abs(dx);
              const oy = (ha.hh + hb.hh) - Math.abs(dy);
              if (ox > 0 && oy > 0 && ox < oy) {
                const nx = dx >= 0 ? 1 : -1;
                const ma = a.massless ? 0.08 : Math.max(0.05, a.mass);
                const mb = b.massless ? 0.08 : Math.max(0.05, b.mass);
                const invSum = 1 / ma + 1 / mb;
                a.x -= nx * ox * ((1 / ma) / invSum);
                b.x += nx * ox * ((1 / mb) / invSum);
                const velAlongN = (b.vx - a.vx) * nx;
                if (velAlongN < 0) {
                  const eA = a.e ?? 0.7, eB = b.e ?? 0.7;
                  const eRest = 0.5 * (eA + eB);
                  const jImp = (-(1 + eRest) * velAlongN) / invSum;
                  a.vx -= (jImp / ma) * nx;
                  b.vx += (jImp / mb) * nx;
                  const mxC = (a.x + b.x) / 2, myC = (a.y + b.y) / 2;
                  brainState.ripples.push({ x: mxC, y: myC, r: 0.18, maxR: 1.15, alpha: 0.9, color: '#e11d48' });
                  if (eA <= 0.01 && eB <= 0.01) {
                    const exactDx = nx * (ha.hw + hb.hw);
                    addBrainWeld(a, b, exactDx, b.y - a.y);
                    enforceBrainWelds(bodies);
                  } else {
                    recordBrainEvent(mxC, myC, '碰撞', '#e11d48');
                  }
                }
              }
              continue;
            }
            const dx = b.x - a.x, dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const minD = (a.r || 0.34) + (b.r || 0.34);
            if (dist < minD && dist > 1e-5) {
              const headOn1D = brainState.smoothTrack && (Math.abs(dy) < 0.38 * minD || (a._onSurfacePrev && b._onSurfacePrev && Math.abs(dy) < 0.55 * minD));
              const nx = headOn1D ? (dx >= 0 ? 1 : -1) : (dx / dist);
              const ny = headOn1D ? 0 : (dy / dist);
              const ma = a.massless ? 0.08 : Math.max(0.05, a.mass);
              const mb = b.massless ? 0.08 : Math.max(0.05, b.mass);
              const invSum = 1 / ma + 1 / mb;
              const overlap = headOn1D ? Math.max(0, minD - Math.abs(dx)) : (minD - dist);
              a.x -= nx * overlap * ((1 / ma) / invSum);
              a.y -= ny * overlap * ((1 / ma) / invSum);
              b.x += nx * overlap * ((1 / mb) / invSum);
              b.y += ny * overlap * ((1 / mb) / invSum);
              const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
              const velAlongN = rvx * nx + rvy * ny;
              if (velAlongN < 0) {
                const eA = a.e ?? 0.85, eB = b.e ?? 0.85;
                const eRest = 0.5 * (eA + eB);
                const jImp = (-(1 + eRest) * velAlongN) / invSum;
                a.vx -= (jImp / ma) * nx;
                a.vy -= (jImp / ma) * ny;
                b.vx += (jImp / mb) * nx;
                b.vy += (jImp / mb) * ny;
                const mxC = (a.x + b.x) / 2, myC = (a.y + b.y) / 2;
                brainState.ripples.push({ x: mxC, y: myC, r: 0.18, maxR: 1.15, alpha: 0.9, color: '#e11d48' });
                if (eA <= 0.01 && eB <= 0.01) {
                  addBrainWeld(a, b, nx * minD, ny * minD);
                  enforceBrainWelds(bodies);
                } else {
                  recordBrainEvent(mxC, myC, '碰撞', '#e11d48');
                }
              }
            }
          }
        }

        // Track velocity turnaround (折返) & per-body v-t / Ek history
        for (const b of bodies) {
          const prevVx = b._prevVx ?? b.vx;
          if (Math.abs(prevVx) > 0.2 && prevVx * b.vx < 0 && brainState.t > 0.15) {
            recordBrainEvent(b.x, b.y, '折返', '#d97706');
          }
          b._prevVx = b.vx;
          const mEff = b.massless ? 0.08 : Math.max(0.05, b.mass);
          const spd = Math.hypot(b.vx, b.vy);
          const ek = 0.5 * mEff * spd * spd;
          if (!brainState.history[b.id]) brainState.history[b.id] = [];
          const arr = brainState.history[b.id];
          if (arr.length === 0 || brainState.t - arr[arr.length - 1].t >= 0.04) {
            arr.push({ t: brainState.t, v: spd, ek });
            if (arr.length > 260) arr.shift();
          }
        }

        for (const b of bodies) {
          if (!b.trail) b.trail = [];
          const last = b.trail[b.trail.length - 1];
          if (!last || Math.hypot(b.x - last.x, b.y - last.y) > 0.14) {
            b.trail.push({ x: b.x, y: b.y });
            if (b.trail.length > 180) b.trail.shift();
          }
        }
        brainState.t += dtTotal;
      }

      function renderBrain() {
        if (el('viewBrain').classList.contains('hidden')) return;
        const { w, h } = resizeCanvas(brainCanvas);
        const ctx = brainCtx;
        ctx.clearRect(0, 0, w, h);

        const s = B_PX_PER_M * brainState.cam.zoom;
        // Infinite panning dot grid
        ctx.fillStyle = '#cbd5e1';
        const gx0 = ((brainState.cam.x % s) + s) % s;
        const gy0 = ((brainState.cam.y % s) + s) % s;
        for (let gx = gx0; gx < w; gx += s) {
          for (let gy = gy0; gy < h; gy += s) {
            ctx.beginPath(); ctx.arc(gx, gy, 1.2, 0, Math.PI * 2); ctx.fill();
          }
        }

        if (!brainState.playing) computeBrainForceSnapshot();
        const sel = brainState.selectedId;
        const snap = brainState.snapTarget;

        // 1. Fields
        for (const f of brainState.entities.filter(e => e.kind === 'field')) {
          const isSel = f.id === sel;
          if (f.fieldType === 'gravity') {
            const p = bWorldToPx(f.x, f.y);
            ctx.fillStyle = 'rgba(245,158,11,0.16)';
            ctx.beginPath(); ctx.arc(p.x, p.y, 30 * brainState.cam.zoom, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f59e0b';
            ctx.strokeStyle = isSel ? '#0f172a' : '#fff';
            ctx.lineWidth = isSel ? 2.5 : 2;
            ctx.beginPath(); ctx.arc(p.x, p.y, 14 * brainState.cam.zoom, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#78350f'; ctx.font = bf(10); ctx.textAlign = 'center';
            ctx.fillText(`GM=${f.GM}`, p.x, p.y + 26 * brainState.cam.zoom);
          } else {
            const p = bWorldToPx(f.x, f.y);
            const pw = f.w * s, ph = f.h * s;
            const isE = f.fieldType === 'efield';
            ctx.fillStyle = isE ? 'rgba(225,29,72,0.08)' : 'rgba(2,132,199,0.08)';
            ctx.strokeStyle = isSel ? '#0f172a' : (isE ? 'rgba(225,29,72,0.5)' : 'rgba(2,132,199,0.5)');
            ctx.lineWidth = isSel ? 2.2 : 1.4;
            ctx.setLineDash([5, 4]);
            ctx.fillRect(p.x, p.y, pw, ph);
            ctx.strokeRect(p.x, p.y, pw, ph);
            ctx.setLineDash([]);
            ctx.fillStyle = isE ? '#be123c' : '#0369a1';
            ctx.font = bf(11); ctx.textAlign = 'left';
            ctx.fillText(isE ? `E (${f.Ex}, ${f.Ey})` : `B=${f.B}`, p.x + 6, p.y + 15);
            if (!isE) {
              ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              const sym = f.B >= 0 ? '×' : '·';
              for (let mx = p.x + 22; mx < p.x + pw - 12; mx += 32) {
                for (let my = p.y + 28; my < p.y + ph - 12; my += 32) ctx.fillText(sym, mx, my);
              }
              ctx.textBaseline = 'alphabetic';
            } else {
              const ang = Math.atan2(f.Ey, f.Ex);
              for (let mx = p.x + 26; mx < p.x + pw - 16; mx += 44) {
                for (let my = p.y + 32; my < p.y + ph - 16; my += 38) {
                  drawArrow(ctx, mx - Math.cos(ang)*10, my - Math.sin(ang)*10, mx + Math.cos(ang)*10, my + Math.sin(ang)*10, 'rgba(225,29,72,0.45)', 1.5, '');
                }
              }
            }
          }
        }

        // 2. Surfaces (with magnetic snap enlargement on endpoints!)
        for (const sf of brainState.entities.filter(e => e.kind === 'surface')) {
          const isSel = sf.id === sel;
          const p1 = bWorldToPx(sf.x1, sf.y1);
          const p2 = bWorldToPx(sf.x2, sf.y2);
          ctx.strokeStyle = isSel ? '#4f46e5' : (Math.abs(sf.beltSpeed) > 0.01 ? '#0891b2' : '#334155');
          ctx.lineWidth = Math.abs(sf.beltSpeed) > 0.01 ? 6 : 4;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();

          if (Math.abs(sf.beltSpeed) > 0.01) {
            ctx.strokeStyle = '#cffafe'; ctx.lineWidth = 2; ctx.setLineDash([6, 10]);
            ctx.lineDashOffset = -(sf.beltSpeed * brainState.t * s);
            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
            ctx.setLineDash([]);
          }
          if (!brainState.playing) {
            [ [p1, 'p1'], [p2, 'p2'] ].forEach(([hp, part]) => {
              const isSnapped = snap && snap.kind === 'surface_pt' && snap.id === sf.id && snap.part === part;
              const rad = isSnapped ? 10.5 : 5.5;
              if (isSnapped) {
                ctx.fillStyle = 'rgba(16,185,129,0.22)';
                ctx.beginPath(); ctx.arc(hp.x, hp.y, 16, 0, Math.PI * 2); ctx.fill();
              }
              ctx.fillStyle = isSnapped ? '#10b981' : '#fff';
              ctx.strokeStyle = isSnapped ? '#047857' : (isSel ? '#4f46e5' : '#64748b');
              ctx.lineWidth = 2;
              ctx.beginPath(); ctx.arc(hp.x, hp.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            });
            // Real-time dashed alignment guides & dimension ruler (L, Δx, h, θ) while dragging surface endpoint!
            if (isSel && brainState.drag && brainState.drag.id === sf.id && (brainState.drag.part === 'p1' || brainState.drag.part === 'p2')) {
              const dxW = sf.x2 - sf.x1, dyW = sf.y2 - sf.y1;
              const lenW = Math.hypot(dxW, dyW);
              const hW = Math.abs(dyW);
              const degW = Math.abs(Math.atan2(dyW, dxW) * 180 / Math.PI);
              ctx.save();
              ctx.strokeStyle = 'rgba(79,70,229,0.38)';
              ctx.lineWidth = 1.2;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
              ctx.setLineDash([]);
              const rx = (p1.x + p2.x) / 2, ry = Math.min(p1.y, p2.y) - 18;
              const rulerTxt = `L=${lenW.toFixed(1)}m · h=${hW.toFixed(1)}m · ${degW.toFixed(0)}°`;
              ctx.font = '600 10px sans-serif';
              const rtw = ctx.measureText(rulerTxt).width + 12;
              ctx.fillStyle = 'rgba(238,242,255,0.95)';
              ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 1;
              ctx.beginPath(); ctx.roundRect(rx - rtw / 2, ry - 9, rtw, 18, 9); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#3730a3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(rulerTxt, rx, ry);
              ctx.restore();
            }
            if (isSel && brainState.angleSnapLabel) {
              const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2 - 16;
              ctx.save();
              ctx.font = 'bold 10px sans-serif';
              const tw = ctx.measureText(`已吸附 ${brainState.angleSnapLabel}`).width + 12;
              ctx.fillStyle = '#d1fae5'; ctx.strokeStyle = '#10b981'; ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.roundRect(mx - tw / 2, my - 9, tw, 18, 9); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#065f46'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(`已吸附 ${brainState.angleSnapLabel}`, mx, my);
              ctx.restore();
            }
          }
        }

        // 2.5 Circular Arc Tracks (单内壁 / 双壁圆管 / 单外壁)
        for (const arc of brainState.entities.filter(e => e.kind === 'arc')) {
          const isSel = arc.id === sel;
          const mode = arc.mode || 'inner';
          const cp = bWorldToPx(arc.cx, arc.cy);
          const pr = arc.R * s;
          const span = arcSpanDeg(arc.a1, arc.a2);
          const isFull = span >= 359;
          const startC = -(arc.a1 * Math.PI) / 180;
          const endC = -(arc.a2 * Math.PI) / 180;
          ctx.save();
          if (mode === 'tube') {
            const halfW = Math.max(0.18, (arc.tubeW || 0.74) / 2) * s;
            // Semi-transparent channel fill
            ctx.strokeStyle = isSel ? 'rgba(99,102,241,0.16)' : 'rgba(100,116,139,0.12)';
            ctx.lineWidth = halfW * 2;
            ctx.lineCap = 'butt';
            ctx.beginPath();
            if (isFull) ctx.arc(cp.x, cp.y, pr, 0, Math.PI * 2);
            else ctx.arc(cp.x, cp.y, pr, startC, endC, true);
            ctx.stroke();
            // Outer & inner solid walls
            ctx.strokeStyle = isSel ? '#4f46e5' : '#334155';
            ctx.lineWidth = 3.2;
            ctx.lineCap = 'round';
            [pr + halfW, Math.max(6, pr - halfW)].forEach(rr => {
              ctx.beginPath();
              if (isFull) ctx.arc(cp.x, cp.y, rr, 0, Math.PI * 2);
              else ctx.arc(cp.x, cp.y, rr, startC, endC, true);
              ctx.stroke();
            });
            // Subtle dashed centerline for visual placement
            ctx.strokeStyle = isSel ? 'rgba(79,70,229,0.45)' : 'rgba(100,116,139,0.32)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            if (isFull) ctx.arc(cp.x, cp.y, pr, 0, Math.PI * 2);
            else ctx.arc(cp.x, cp.y, pr, startC, endC, true);
            ctx.stroke();
            ctx.setLineDash([]);
          } else {
            ctx.strokeStyle = isSel ? '#4f46e5' : (mode === 'outer' ? '#0891b2' : '#334155');
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            if (isFull) ctx.arc(cp.x, cp.y, pr, 0, Math.PI * 2);
            else ctx.arc(cp.x, cp.y, pr, startC, endC, true);
            ctx.stroke();
          }
          // Center crosshair & concentric snap halo
          const isArcCenterSnap = snap && snap.kind === 'arc_center' && snap.id === arc.id;
          if (isArcCenterSnap) {
            ctx.fillStyle = 'rgba(16,185,129,0.22)';
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cp.x, cp.y, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.strokeStyle = isArcCenterSnap ? '#059669' : (isSel ? 'rgba(79,70,229,0.6)' : 'rgba(100,116,139,0.45)');
          ctx.lineWidth = isArcCenterSnap ? 2 : 1.2;
          ctx.setLineDash(isArcCenterSnap ? [] : [3, 3]);
          ctx.beginPath(); ctx.moveTo(cp.x - 6, cp.y); ctx.lineTo(cp.x + 6, cp.y); ctx.moveTo(cp.x, cp.y - 6); ctx.lineTo(cp.x, cp.y + 6); ctx.stroke();
          ctx.setLineDash([]);
          if (!brainState.playing && !isFull) {
            const pA1 = bWorldToPx(arc.cx + Math.cos(arc.a1 * Math.PI / 180) * arc.R, arc.cy - Math.sin(arc.a1 * Math.PI / 180) * arc.R);
            const pA2 = bWorldToPx(arc.cx + Math.cos(arc.a2 * Math.PI / 180) * arc.R, arc.cy - Math.sin(arc.a2 * Math.PI / 180) * arc.R);
            [ [pA1, '#4f46e5', `${Math.round(arc.a1)}°`], [pA2, '#059669', `${Math.round(arc.a2)}°`] ].forEach(([hp, col, lbl]) => {
              ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 2.2;
              ctx.beginPath(); ctx.arc(hp.x, hp.y, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              if (isSel) {
                ctx.fillStyle = col; ctx.font = bf(10); ctx.textAlign = 'center';
                ctx.fillText(lbl, hp.x, hp.y - 10);
              }
            });
          }
          // Place R label cleanly along the top-right rim so concentric circles never overlap labels!
          const lblDeg = isFull ? 45 : (arc.a1 + span / 2);
          const lblRad = lblDeg * Math.PI / 180;
          const rimR = mode === 'tube' ? (pr + Math.max(0.18, (arc.tubeW || 0.74) / 2) * s + 14) : (pr + 14);
          const lx = cp.x + Math.cos(lblRad) * rimR;
          const ly = cp.y - Math.sin(lblRad) * rimR;
          const modeTag = mode === 'tube' ? '圆管 ' : (mode === 'outer' ? '外壁 ' : '');
          const rTxt = isSel ? `${modeTag}R=${arc.R}m${isFull ? '' : ' · ' + Math.round(span) + '°'}` : `${modeTag}R=${arc.R}m`;
          ctx.font = bf(10);
          const rtw = ctx.measureText(rTxt).width + 10;
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.strokeStyle = isSel ? '#c7d2fe' : '#e2e8f0';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.roundRect(lx - rtw / 2, ly - 9, rtw, 18, 9); ctx.fill(); ctx.stroke();
          ctx.fillStyle = isSel ? '#4338ca' : '#64748b';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(rTxt, lx, ly);
          ctx.restore();
        }

        // 3. Dual-End Springs!
        for (const spRaw of brainState.entities.filter(e => e.kind === 'spring')) {
          const sp = normalizeSpring(spRaw);
          const paW = getSpringEndPos(sp.a);
          const pbW = getSpringEndPos(sp.b);
          const p1 = bWorldToPx(paW.x, paW.y);
          const p2 = bWorldToPx(pbW.x, pbW.y);
          const dx = p2.x - p1.x, dy = p2.y - p1.y;
          const len = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          ctx.save();
          ctx.translate(p1.x, p1.y); ctx.rotate(ang);
          ctx.strokeStyle = sp.id === sel ? '#0f172a' : '#0d9488'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(0, 0);
          for (let i = 0; i < 9; i++) {
            ctx.lineTo(((i + 0.5) / 9) * len, i % 2 === 0 ? -8 : 8);
          }
          ctx.lineTo(len, 0); ctx.stroke();
          ctx.restore();

          // Draw BOTH draggable endpoint balls (solid if free/anchored, teal ring if bound to body)
          [ [p1, sp.a], [p2, sp.b] ].forEach(([ep, endCfg]) => {
            const bound = endCfg.type === 'body';
            ctx.fillStyle = bound ? '#14b8a6' : '#0f172a';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(ep.x, ep.y, bound ? 6.5 : 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
        }

        // 3.2 Light Ropes (轻绳：拉直实线，松弛垂曲线)
        for (const rpRaw of brainState.entities.filter(e => e.kind === 'rope')) {
          const rp = normalizeRope(rpRaw);
          const paW = getSpringEndPos(rp.a), pbW = getSpringEndPos(rp.b);
          const p1 = bWorldToPx(paW.x, paW.y);
          const p2 = bWorldToPx(pbW.x, pbW.y);
          const distW = Math.hypot(pbW.x - paW.x, pbW.y - paW.y);
          const taut = distW >= rp.L - 0.04;
          ctx.save();
          ctx.strokeStyle = rp.id === sel ? '#0f172a' : (taut ? '#b45309' : '#94a3b8');
          ctx.lineWidth = taut ? 2.8 : 2.0;
          ctx.setLineDash(taut ? [] : [5, 4]);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          if (taut) {
            ctx.lineTo(p2.x, p2.y);
          } else {
            const slack = Math.max(0.1, rp.L - distW);
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2 + Math.min(72, slack * s * 0.45);
            ctx.quadraticCurveTo(mx, my, p2.x, p2.y);
          }
          ctx.stroke();
          ctx.setLineDash([]);
          if (rp.id === sel || (taut && rp.lastTension > 0.1)) {
            const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2 - 12;
            ctx.font = bf(10); ctx.textAlign = 'center';
            ctx.fillStyle = taut ? '#92400e' : '#64748b';
            ctx.fillText(taut ? `T=${(rp.lastTension || 0).toFixed(1)}N · L=${rp.L.toFixed(1)}m` : `松弛 · L=${rp.L.toFixed(1)}m`, mx, my);
          }
          ctx.restore();
          [ [p1, rp.a], [p2, rp.b] ].forEach(([ep, endCfg]) => {
            const bound = endCfg.type === 'body';
            ctx.fillStyle = bound ? '#f59e0b' : '#0f172a';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(ep.x, ep.y, bound ? 6 : 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
        }

        // 3.5 Ghost Comparison Trails from Previous Run (错题一键对比)
        for (const [bid, pts] of Object.entries(brainState.prevTrails || {})) {
          if (!pts || pts.length < 2) continue;
          ctx.save();
          ctx.strokeStyle = '#94a3b8';
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          pts.forEach((pt, idx) => {
            const tp = bWorldToPx(pt.x, pt.y);
            if (idx === 0) ctx.moveTo(tp.x, tp.y); else ctx.lineTo(tp.x, tp.y);
          });
          ctx.stroke();
          ctx.restore();
        }

        // 3.6 Collision Ripple Rings
        for (const gd of brainState.alignGuides || []) {
          ctx.save();
          ctx.strokeStyle = gd.color || '#0ea5e9';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          if (gd.axis === 'x') {
            const pxX = bWorldToPx(gd.val, 0).x;
            ctx.moveTo(pxX, 0); ctx.lineTo(pxX, h);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = 'bold 10px sans-serif';
            const tw = ctx.measureText(gd.label).width + 10;
            ctx.fillStyle = gd.color || '#0ea5e9';
            ctx.fillRect(pxX + 6, 14, tw, 18);
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            ctx.fillText(gd.label, pxX + 11, 23);
          } else {
            const pyY = bWorldToPx(0, gd.val).y;
            ctx.moveTo(0, pyY); ctx.lineTo(w, pyY);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = 'bold 10px sans-serif';
            const tw = ctx.measureText(gd.label).width + 10;
            ctx.fillStyle = gd.color || '#0ea5e9';
            ctx.fillRect(12, pyY - 22, tw, 18);
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            ctx.fillText(gd.label, 17, pyY - 13);
          }
          ctx.restore();
        }
        for (const w of brainState.welds || []) {
          const ba = brainState.entities.find(x => x.id === w.aId);
          const bb = brainState.entities.find(x => x.id === w.bId);
          if (!ba || !bb) continue;
          const pa = bWorldToPx(ba.x, ba.y), pb = bWorldToPx(bb.x, bb.y);
          const mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
          ctx.save();
          ctx.strokeStyle = '#e11d48';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
          ctx.fillStyle = '#e11d48';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(mx, my, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        for (const rp of brainState.ripples || []) {
          const rpx = bWorldToPx(rp.x, rp.y);
          ctx.save();
          ctx.strokeStyle = rp.color || '#e11d48';
          ctx.globalAlpha = Math.max(0, rp.alpha);
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(rpx.x, rpx.y, rp.r * s, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 4. Body Trails, Bodies, Velocity Vectors, Snap Halo & LIVE Status Badges!
        for (const b of brainState.entities.filter(e => e.kind === 'body')) {
          if (b.trail && b.trail.length > 1) {
            ctx.strokeStyle = b.color || '#3b82f6'; ctx.globalAlpha = 0.42; ctx.lineWidth = 2;
            ctx.beginPath();
            b.trail.forEach((pt, idx) => {
              const tp = bWorldToPx(pt.x, pt.y);
              if (idx === 0) ctx.moveTo(tp.x, tp.y); else ctx.lineTo(tp.x, tp.y);
            });
            ctx.stroke(); ctx.globalAlpha = 1;
          }
          const bp = bWorldToPx(b.x, b.y);
          const isSnapBody = snap && snap.kind === 'body' && snap.id === b.id;
          const isBlk = bodyShape(b) === 'block';
          const hs = bodyHalfSize(b);
          const pr = (isBlk ? hs.hh : (b.r || 0.34)) * s * (isSnapBody ? 1.15 : 1.0);

          if (isSnapBody) {
            ctx.fillStyle = 'rgba(16,185,129,0.22)';
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 2;
            if (isBlk) {
              ctx.beginPath(); ctx.roundRect(bp.x - hs.hw * s - 8, bp.y - hs.hh * s - 8, hs.hw * 2 * s + 16, hs.hh * 2 * s + 16, 8); ctx.fill(); ctx.stroke();
            } else {
              ctx.beginPath(); ctx.arc(bp.x, bp.y, pr + 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
          }

          ctx.fillStyle = b.color || (isBlk ? '#d97706' : '#3b82f6');
          ctx.strokeStyle = isSnapBody ? '#047857' : (b.id === sel ? '#0f172a' : (isBlk ? '#78350f' : '#1e3a8a'));
          ctx.lineWidth = (b.id === sel || isSnapBody) ? 3 : 1.8;
          if (isBlk) {
            ctx.beginPath();
            ctx.roundRect(bp.x - hs.hw * s, bp.y - hs.hh * s, hs.hw * 2 * s, hs.hh * 2 * s, 5);
            ctx.fill(); ctx.stroke();
          } else {
            ctx.beginPath(); ctx.arc(bp.x, bp.y, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = '#fff'; ctx.font = bf(10); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const lblTxt = b.massless ? '轻' : (isBlk && hs.hw * 2 >= 1.5 ? `${b.mass}kg · ${Number((hs.hw*2).toFixed(1))}m` : `${b.mass}kg`);
          ctx.fillText(lblTxt, bp.x, bp.y);

          // Force vectors (G, N, f, Fe, Fb, Fs, Fg)
          if (brainState.showForces && b.lastForces && b.lastForces.length > 0) {
            const z = brainState.cam.zoom;
            const maxF = Math.max(10, ...b.lastForces.map(item => Math.hypot(item.fx, item.fy)));
            for (const fItem of b.lastForces) {
              const mag = Math.hypot(fItem.fx, fItem.fy);
              if (mag < 0.05) continue;
              const ux = fItem.fx / mag, uy = fItem.fy / mag;
              const pxLen = Math.max(22, Math.min(72, (mag / maxF) * 62 + 10)) * Math.max(0.75, Math.min(1.25, z));
              const ex = bp.x + ux * (pr + pxLen);
              const ey = bp.y + uy * (pr + pxLen);
              drawArrow(ctx, bp.x + ux * (pr * 0.45), bp.y + uy * (pr * 0.45), ex, ey, fItem.color, 2.2, `${fItem.name} ${mag.toFixed(1)}N`);
            }
          }

          // Velocity arrow while moving or when v0 != 0
          const spd = Math.hypot(b.vx, b.vy);
          if (spd > 0.15) {
            drawArrow(ctx, bp.x, bp.y, bp.x + b.vx * 11 * brainState.cam.zoom, bp.y + b.vy * 11 * brainState.cam.zoom, '#0ea5e9', 2, `v=${spd.toFixed(1)}`, true);
          }

          // Live status badge right above body!
          const statusLabel = isSnapBody
            ? '松手吸附连接'
            : `${b.statusText || '静止'} · v=${spd.toFixed(1)}`;
          ctx.save();
          ctx.font = bf(10, '600');
          const tw = ctx.measureText(statusLabel).width + (brainState.largeFont ? 16 : 12);
          const bh = brainState.largeFont ? 22 : 18;
          const by = bp.y - pr - (brainState.largeFont ? 20 : 16);
          ctx.fillStyle = isSnapBody ? '#d1fae5' : 'rgba(255,255,255,0.94)';
          ctx.strokeStyle = isSnapBody ? '#10b981' : '#cbd5e1';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.roundRect(bp.x - tw / 2, by - bh / 2, tw, bh, bh / 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = isSnapBody ? '#065f46' : '#334155';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(statusLabel, bp.x, by);
          ctx.restore();
        }

        // 5. Key Moment Diamond Markers (碰撞 / 折返)
        for (const ev of brainState.events) {
          const ep = bWorldToPx(ev.x, ev.y);
          ctx.save();
          ctx.fillStyle = ev.color || '#e11d48';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(ep.x, ep.y - 7); ctx.lineTo(ep.x + 7, ep.y);
          ctx.lineTo(ep.x, ep.y + 7); ctx.lineTo(ep.x - 7, ep.y);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.font = bf(10); ctx.textAlign = 'center';
          ctx.fillStyle = ev.color || '#e11d48';
          ctx.fillText(ev.label, ep.x, ep.y - 11);
          ctx.restore();
        }
      }

      function renderBrainChart() {
        if (!brainState.chartOpen) return;
        const totBar = el('brainSysTotals');
        if (totBar) {
          const allB = brainState.entities.filter(e => e.kind === 'body');
          const yRef = 6.0;
          let sumPx = 0, sumEk = 0, sumEp = 0;
          for (const b of allB) {
            const m = b.massless ? 0.08 : Math.max(0.05, b.mass);
            const v2 = b.vx * b.vx + b.vy * b.vy;
            sumPx += m * b.vx;
            sumEk += 0.5 * m * v2;
            sumEp += m * brainState.g * (yRef - b.y);
          }
          totBar.innerHTML = `<span class="text-sky-700">pₓ = ${sumPx.toFixed(2)}</span><span class="text-emerald-700">Eₖ = ${sumEk.toFixed(2)} J</span><span class="text-amber-700">Eₚ = ${sumEp.toFixed(2)} J</span><span class="text-indigo-700">E总 = ${(sumEk + sumEp).toFixed(2)} J</span>`;
        }
        const c = el('brainChartCanvas');
        if (!c) return;
        const { w, h } = resizeCanvas(c);
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        const target = brainState.entities.find(e => e.id === brainState.selectedId && e.kind === 'body')
          || brainState.entities.find(e => e.kind === 'body');
        if (!target) {
          ctx.fillStyle = '#94a3b8'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('请先添加或选中一个物块', w / 2, h / 2);
          return;
        }
        const data = brainState.history[target.id] || [];
        if (data.length < 2) {
          ctx.fillStyle = '#94a3b8'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(`点击「开始运行」记录「${target.name}」的 v-t 与动能曲线`, w / 2, h / 2);
          return;
        }
        const padL = 36, padR = 14, padT = 18, padB = 20;
        const pw = w - padL - padR, ph = h - padT - padB;
        const tMin = data[0].t, tMax = Math.max(tMin + 0.5, data[data.length - 1].t);
        const vMax = Math.max(1, ...data.map(d => d.v)) * 1.15;
        const ekMax = Math.max(1, ...data.map(d => d.ek)) * 1.15;

        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
        ctx.strokeRect(padL, padT, pw, ph);

        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2;
        ctx.beginPath();
        data.forEach((d, i) => {
          const x = padL + ((d.t - tMin) / (tMax - tMin)) * pw;
          const y = padT + ph - (d.v / vMax) * ph;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();

        ctx.strokeStyle = '#059669'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]);
        ctx.beginPath();
        data.forEach((d, i) => {
          const x = padL + ((d.t - tMin) / (tMax - tMin)) * pw;
          const y = padT + ph - (d.ek / ekMax) * ph;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        const last = data[data.length - 1];
        ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'left';
        ctx.fillStyle = '#0284c7'; ctx.fillText(`v=${last.v.toFixed(2)} m/s`, padL + 6, 12);
        ctx.fillStyle = '#059669'; ctx.fillText(`Ek=${last.ek.toFixed(2)} J`, padL + 96, 12);
        ctx.fillStyle = '#64748b'; ctx.textAlign = 'right';
        ctx.fillText(`t=${last.t.toFixed(2)}s`, w - padR, h - 5);
      }

      function renderBrainInspector() {
        const box = el('brainInspector');
        const delBtn = el('btnBrainDelete');
        const dupBtn = el('btnBrainDup');
        const ent = brainState.entities.find(e => e.id === brainState.selectedId);
        if (!ent) {
          delBtn.classList.add('hidden');
          if (dupBtn) dupBtn.classList.add('hidden');
          box.innerHTML = '<div class="rounded-lg bg-slate-50 border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">点击画布上的任意构件<br/>查看或修改它的物理参数</div>';
          return;
        }
        delBtn.classList.remove('hidden');
        if (dupBtn) dupBtn.classList.remove('hidden');
        const hasEM = brainState.entities.some(e => e.kind === 'field' && (e.fieldType === 'efield' || e.fieldType === 'bfield'));

        const row = (label, key, val, step = 0.5) => `
          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-600">${label}</span>
            <input type="number" data-prop="${key}" step="${step}" value="${val}" class="w-20 text-right font-semibold border border-slate-200 rounded px-1.5 py-0.5 tabular" />
          </div>`;

        let html = `<div class="font-bold text-slate-900 pb-1.5 border-b border-slate-100">${ent.name}</div>`;
        if (ent.kind === 'body') {
          const spd = Math.hypot(ent.vx, ent.vy);
          const isBlk = bodyShape(ent) === 'block';
          html += `
            <div class="text-[11px] bg-indigo-50/70 text-indigo-900 px-2 py-1.5 rounded-lg border border-indigo-100 font-medium tabular">
              状态：${ent.statusText || '静止'}<br/>速率：${spd.toFixed(2)} m/s<br/><span class="text-[10px] text-slate-600">${formatBrainForceSummary(ent)}</span>
            </div>
            <div class="grid grid-cols-2 gap-1 text-[11px]">
              <button type="button" data-bshape="ball" class="py-1 rounded-lg border font-semibold transition ${!isBlk ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">● 小球</button>
              <button type="button" data-bshape="block" class="py-1 rounded-lg border font-semibold transition ${isBlk ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">▭ 木板 / 滑块</button>
            </div>
            ${isBlk
              ? row('长度 w (m)', 'w', Number((ent.w || 2.4).toFixed(2)), 0.1) +
                row('高度 h (m)', 'h', Number((ent.h || 0.44).toFixed(2)), 0.05) +
                row('板面动摩擦 μ', 'mu', ent.mu !== undefined ? ent.mu : 0.25, 0.05)
              : row('半径 r (m)', 'r', Number((ent.r || 0.34).toFixed(2)), 0.05)}
            <label class="flex items-center justify-between cursor-pointer text-slate-700 bg-slate-50 px-2 py-1.5 rounded-lg border border-slate-200">
              <span>轻质 (忽略质量)</span>
              <input type="checkbox" data-check="massless" ${ent.massless ? 'checked' : ''} class="rounded text-violet-600" />
            </label>
            ${ent.massless ? '' : row('质量 m (kg)', 'mass', ent.mass, 0.5)}
            ${row('初速度 vx', 'vx', Number(ent.vx.toFixed(1)), 0.5)}
            ${row('初速度 vy', 'vy', Number(ent.vy.toFixed(1)), 0.5)}
            ${row('弹性恢复 e（球间）', 'e', ent.e, 0.05)}
            ${row('恒定外力 F (N)', 'Fext', ent.Fext || 0, 1)}
            ${row('外力角 (° 右0上90)', 'Fdeg', ent.Fdeg || 0, 15)}
            <div class="pt-1 border-t border-pink-100 space-y-1">
              <div class="flex items-center justify-between text-[11px] text-pink-700 font-semibold">
                <span>变力函数 F(t)</span>
                <span class="text-[10px] font-normal text-slate-400">留空则用恒力</span>
              </div>
              <input type="text" id="inpBrainFexpr" value="${(ent.Fexpr || '').replace(/"/g, '&quot;')}" placeholder="如 6*t 或 8*sin(2*t)" class="w-full text-[11px] font-mono border border-pink-200 rounded px-2 py-1 bg-pink-50/30 focus:outline-none focus:border-pink-400" />
              <div class="flex flex-wrap gap-1">
                <button type="button" data-fexpr="" class="text-[10px] px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200 hover:bg-slate-100">恒力</button>
                <button type="button" data-fexpr="4*t" class="text-[10px] px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100">4*t</button>
                <button type="button" data-fexpr="8*sin(2*t)" class="text-[10px] px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100">8*sin(2*t)</button>
                <button type="button" data-fexpr="t<2?8:0" class="text-[10px] px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100">t&lt;2?8:0</button>
              </div>
            </div>
            ${hasEM ? `<div class="pt-1.5 border-t border-rose-100 space-y-1.5">
              <div class="text-[10px] font-semibold text-rose-600">⚡ 检测到电磁场：请确认带电量</div>
              ${row('电荷量 q (C)', 'q', ent.q, 0.5)}
            </div>` : ''}
          `;
        } else if (ent.kind === 'surface') {
          const angDeg = Math.atan2(ent.y2 - ent.y1, ent.x2 - ent.x1) * 180 / Math.PI;
          html += row('动摩擦 μ', 'mu', ent.mu, 0.05) + row('传送带速 vᵦ', 'beltSpeed', ent.beltSpeed || 0, 0.5) +
            `<div class="pt-1.5 border-t border-slate-100 space-y-1.5">
              <div class="flex items-center justify-between text-[11px] text-slate-600">
                <span>当前倾角</span>
                <span class="font-bold text-slate-900 tabular">${Math.abs(angDeg).toFixed(1)}°</span>
              </div>
              <div class="flex flex-wrap gap-1">
                <button type="button" data-sf-ang="0" class="text-[10px] font-semibold px-2 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition">设为水平 0°</button>
                <button type="button" data-sf-ang="30" class="text-[10px] font-medium px-2 py-1 rounded bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition">30°</button>
                <button type="button" data-sf-ang="37" class="text-[10px] font-medium px-2 py-1 rounded bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition">37°</button>
                <button type="button" data-sf-ang="45" class="text-[10px] font-medium px-2 py-1 rounded bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition">45°</button>
                <button type="button" data-sf-ang="90" class="text-[10px] font-medium px-2 py-1 rounded bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition">竖直 90°</button>
              </div>
            </div>`;
        } else if (ent.kind === 'arc') {
          const span = Math.round(arcSpanDeg(ent.a1, ent.a2));
          const mode = ent.mode || 'inner';
          html += `<div class="grid grid-cols-3 gap-1 text-[10px]">
              <button type="button" data-arc-mode="inner" class="py-1 rounded-lg border font-semibold transition ${mode === 'inner' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">单内壁</button>
              <button type="button" data-arc-mode="tube" class="py-1 rounded-lg border font-semibold transition ${mode === 'tube' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">双壁圆管</button>
              <button type="button" data-arc-mode="outer" class="py-1 rounded-lg border font-semibold transition ${mode === 'outer' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">单外壁</button>
            </div>` +
            row('圆弧半径 R (m)', 'R', ent.R, 0.1) +
            (mode === 'tube' ? row('管径宽度 (m)', 'tubeW', Number((ent.tubeW || 0.74).toFixed(2)), 0.04) : '') +
            row('起始角 a₁ (°)', 'a1', ent.a1, 1) +
            row('终止角 a₂ (°)', 'a2', ent.a2, 1) +
            row('动摩擦 μ', 'mu', ent.mu || 0, 0.05) +
            (mode === 'tube' ? `<div class="flex flex-wrap gap-1">
              <button type="button" id="btnArcFitBall" class="flex-1 text-[10px] font-semibold py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition">管径贴合球径</button>
              <button type="button" id="btnArcPutBall" class="flex-1 text-[10px] font-semibold py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition">把球放入管内</button>
            </div>` : '') +
            `<div class="grid grid-cols-2 gap-1">
              <button type="button" data-arc-exit="0" class="text-[10px] font-semibold py-1 rounded border transition ${!ent.exitAfterOneTurn ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">🔁 持续绕圈</button>
              <button type="button" data-arc-exit="1" class="text-[10px] font-semibold py-1 rounded border transition ${ent.exitAfterOneTurn ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-teal-50'}">↪️ 绕一圈出轨</button>
            </div>
            <div class="text-[10px] text-indigo-700 bg-indigo-50/70 px-2 py-1 rounded border border-indigo-100">
              ${ent.exitAfterOneTurn ? '过山车模式：绕满一圈回到底端切点时自动切向释放，不影响其他圆环。' : (mode === 'tube' ? '细圆管模型：小球在管壁内运动不穿模，最高点 v=0 也不脱离。' : `当前圆心角跨度：<b>${span}°</b>（拖动圆心或切点可磁吸对齐）`)}
            </div>
            <div class="flex flex-wrap gap-1 pt-1">
              <button type="button" data-arc-preset="37" class="text-[10px] px-2 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100">37° 弧</button>
              <button type="button" data-arc-preset="53" class="text-[10px] px-2 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100">53° 弧</button>
              <button type="button" data-arc-preset="q" class="text-[10px] px-2 py-1 rounded bg-slate-50 border border-slate-200 hover:bg-slate-100">1/4 圆</button>
              <button type="button" data-arc-preset="semi" class="text-[10px] px-2 py-1 rounded bg-slate-50 border border-slate-200 hover:bg-slate-100">半圆</button>
              <button type="button" data-arc-preset="full" class="text-[10px] px-2 py-1 rounded bg-slate-50 border border-slate-200 hover:bg-slate-100">全圆</button>
            </div>`;
        } else if (ent.kind === 'field') {
          if (ent.fieldType === 'efield') html += row('场强 Ex', 'Ex', ent.Ex, 1) + row('场强 Ey', 'Ey', ent.Ey, 1);
          if (ent.fieldType === 'bfield') html += row('磁感强度 B', 'B', ent.B, 0.5);
          if (ent.fieldType === 'gravity') html += row('引力常数 GM', 'GM', ent.GM, 10);
        } else if (ent.kind === 'spring') {
          const sp = normalizeSpring(ent);
          const lbl = (e) => e.type === 'body' ? (brainState.entities.find(x => x.id === e.bodyId)?.name || '物体') : '自由/固定端';
          const pa = getSpringEndPos(sp.a), pb = getSpringEndPos(sp.b);
          const curD = Math.hypot(pb.x - pa.x, pb.y - pa.y);
          html += row('劲度系数 k', 'k', sp.k, 5) + row('原长 L₀ (m)', 'l0', Number(sp.l0.toFixed(2)), 0.2) +
            `<button type="button" id="btnSpringFitLen" class="w-full text-[11px] font-medium py-1 rounded bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 transition">按当前距离设为原长 (${curD.toFixed(2)}m · F弹=0)</button>
            <div class="text-[11px] bg-teal-50/70 text-teal-900 p-2 rounded-lg border border-teal-100 leading-relaxed">
              A 端：<b>${lbl(sp.a)}</b><br/>B 端：<b>${lbl(sp.b)}</b><br/>
              <span class="text-[10px] text-teal-700">拖端点可拆开/吸附；拖弹簧中间段可带着两端物体整体平移！</span>
            </div>`;
        } else if (ent.kind === 'rope') {
          const rp = normalizeRope(ent);
          const lbl = (e) => e.type === 'body' ? (brainState.entities.find(x => x.id === e.bodyId)?.name || '物体') : '固定端';
          const pa = getSpringEndPos(rp.a), pb = getSpringEndPos(rp.b);
          const curD = Math.hypot(pb.x - pa.x, pb.y - pa.y);
          html += row('绳长 L (m)', 'L', Number(rp.L.toFixed(2)), 0.1) +
            `<button type="button" id="btnRopeFitLen" class="w-full text-[11px] font-medium py-1 rounded bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition">按当前距离设为绳长 (${curD.toFixed(2)}m)</button>
            <div class="text-[11px] bg-amber-50/70 text-amber-900 p-2 rounded-lg border border-amber-100 leading-relaxed">
              A 端：<b>${lbl(rp.a)}</b><br/>B 端：<b>${lbl(rp.b)}</b><br/>当前张力：<b>${(rp.lastTension || 0).toFixed(1)} N</b><br/>
              <span class="text-[10px] text-amber-700">轻绳只拉不推；拖动两端圆点可吸附物体或轨道端点。</span>
            </div>`;
        }
        box.innerHTML = html;

        box.querySelectorAll('[data-bshape]').forEach(btn => {
          btn.addEventListener('click', () => {
            const next = btn.dataset.bshape;
            ent.shape = next;
            if (next === 'block') {
              if (!ent.w) ent.w = 2.4;
              if (!ent.h) ent.h = 0.44;
              if (ent.mu === undefined) ent.mu = 0.25;
            } else {
              if (!ent.r) ent.r = 0.34;
            }
            saveBrainSnapshot(); renderBrainInspector(); renderBrain();
          });
        });
        const fitRopeBtn = el('btnRopeFitLen');
        if (fitRopeBtn && ent.kind === 'rope') {
          fitRopeBtn.addEventListener('click', () => {
            const pa = getSpringEndPos(ent.a), pb = getSpringEndPos(ent.b);
            ent.L = Math.max(0.2, Math.hypot(pb.x - pa.x, pb.y - pa.y));
            saveBrainSnapshot(); renderBrainInspector(); renderBrain();
          });
        }
        const fitSpringBtn = el('btnSpringFitLen');
        if (fitSpringBtn && ent.kind === 'spring') {
          fitSpringBtn.addEventListener('click', () => {
            pushBrainUndo();
            const pa = getSpringEndPos(ent.a), pb = getSpringEndPos(ent.b);
            ent.l0 = Math.max(0.2, Math.hypot(pb.x - pa.x, pb.y - pa.y));
            saveBrainSnapshot(); renderBrainInspector(); renderBrain();
            showToast(`弹簧原长已设为 ${ent.l0.toFixed(2)}m（当前弹力 F弹 = 0）`);
          });
        }

        const fexprInp = el('inpBrainFexpr');
        if (fexprInp) {
          fexprInp.addEventListener('input', () => {
            ent.Fexpr = fexprInp.value;
            saveBrainSnapshot(); renderBrain();
          });
        }
        box.querySelectorAll('[data-fexpr]').forEach(btn => {
          btn.addEventListener('click', () => {
            ent.Fexpr = btn.dataset.fexpr;
            if (ent.Fexpr && !(ent.Fext > 0)) ent.Fext = 0;
            saveBrainSnapshot(); renderBrainInspector(); renderBrain();
          });
        });
        box.querySelectorAll('[data-arc-exit]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushBrainUndo();
            ent.exitAfterOneTurn = btn.dataset.arcExit === '1';
            saveBrainSnapshot(); renderBrainInspector(); renderBrain();
            showToast(ent.exitAfterOneTurn ? '已切换为「绕一圈自动出轨」模式' : '已切换为「持续绕圈」模式');
          });
        });
        box.querySelectorAll('[data-arc-mode]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushBrainUndo();
            ent.mode = btn.dataset.arcMode;
            if (ent.mode === 'tube' && !(ent.tubeW > 0)) {
              const firstB = brainState.entities.find(x => x.kind === 'body');
              ent.tubeW = firstB ? Number((bodyHalfSize(firstB).hh * 2 + 0.04).toFixed(2)) : 0.72;
            }
            saveBrainSnapshot(); renderBrainInspector(); renderBrain();
          });
        });
        if (el('btnArcFitBall') && ent.kind === 'arc') {
          el('btnArcFitBall').addEventListener('click', () => {
            const firstB = brainState.entities.find(x => x.kind === 'body');
            if (!firstB) { showToast('画布上还没有小球'); return; }
            pushBrainUndo();
            ent.tubeW = Number((bodyHalfSize(firstB).hh * 2).toFixed(2));
            saveBrainSnapshot(); renderBrainInspector(); renderBrain();
            showToast(`管径已精确贴合「${firstB.name}」直径 (${ent.tubeW}m)`);
          });
        }
        if (el('btnArcPutBall') && ent.kind === 'arc') {
          el('btnArcPutBall').addEventListener('click', () => {
            const firstB = brainState.entities.find(x => x.kind === 'body');
            if (!firstB) { showToast('请先添加一个小球'); return; }
            pushBrainUndo();
            firstB.x = ent.cx;
            firstB.y = ent.cy + ent.R;
            firstB.trail = [];
            saveBrainSnapshot(); renderBrainInspector(); renderBrain();
            showToast(`已将「${firstB.name}」放到圆管最低点`);
          });
        }
        box.querySelectorAll('[data-arc-preset]').forEach(btn => {
          btn.addEventListener('click', () => {
            const mode = btn.dataset.arcPreset;
            if (mode === '37') { ent.a1 = 233; ent.a2 = 270; }
            else if (mode === '53') { ent.a1 = 217; ent.a2 = 270; }
            else if (mode === 'q') { ent.a1 = 180; ent.a2 = 270; }
            else if (mode === 'semi') { ent.a1 = 270; ent.a2 = 90; }
            else if (mode === 'full') { ent.a1 = 0; ent.a2 = 360; }
            saveBrainSnapshot(); renderBrainInspector(); renderBrain();
          });
        });
        box.querySelectorAll('[data-sf-ang]').forEach(btn => {
          btn.addEventListener('click', () => {
            const targetDeg = Number(btn.dataset.sfAng);
            const len = Math.max(0.5, Math.hypot(ent.x2 - ent.x1, ent.y2 - ent.y1));
            const sgnX = ent.x2 >= ent.x1 ? 1 : -1;
            const sgnY = ent.y2 >= ent.y1 ? 1 : -1;
            if (targetDeg === 0) {
              ent.y2 = ent.y1;
              ent.x2 = ent.x1 + sgnX * len;
            } else if (targetDeg === 90) {
              ent.x2 = ent.x1;
              ent.y2 = ent.y1 + sgnY * len;
            } else {
              const rad = targetDeg * Math.PI / 180;
              ent.x2 = ent.x1 + sgnX * Math.cos(rad) * len;
              ent.y2 = ent.y1 + sgnY * Math.sin(rad) * len;
            }
            saveBrainSnapshot();
            renderBrainInspector();
            renderBrain();
          });
        });

        box.querySelectorAll('[data-prop]').forEach(inp => {
          inp.addEventListener('change', () => {
            const v = parseFloat(inp.value);
            if (!Number.isNaN(v)) { pushBrainUndo(); ent[inp.dataset.prop] = v; }
            saveBrainSnapshot();
            updateBrainLint();
            renderBrain();
          });
        });
        box.querySelectorAll('[data-check]').forEach(chk => {
          chk.addEventListener('change', () => {
            ent[chk.dataset.check] = chk.checked;
            saveBrainSnapshot();
            renderBrainInspector();
            updateBrainLint();
            renderBrain();
          });
        });
      }

      // Add entity handlers (centered inside current camera view!)
      document.querySelectorAll('.brain-add-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const rect = brainCanvas.getBoundingClientRect();
          const c = bPxToWorld(rect.width / 2, rect.height / 2);
          const kind = btn.dataset.add;
          let ent;
          if (kind === 'body') ent = { id: brainNextId++, kind: 'body', shape: 'ball', name: `小球 ${brainNextId-1}`, x: c.x + (Math.random()-0.5)*1.2, y: c.y - 1.2, vx: 0, vy: 0, mass: 2, massless: false, q: 0, r: 0.34, e: 0.8, color: '#7c3aed', trail: [], statusText: '静止 · 待释放' };
          if (kind === 'plank') ent = { id: brainNextId++, kind: 'body', shape: 'block', name: `木板 ${brainNextId-1}`, x: c.x, y: c.y + 0.6, vx: 0, vy: 0, mass: 3, massless: false, q: 0, w: 3.4, h: 0.44, mu: 0.25, e: 0.2, color: '#d97706', trail: [], statusText: '静止 · 待释放' };
          if (kind === 'flat') ent = { id: brainNextId++, kind: 'surface', name: '水平轨道', x1: c.x - 3, y1: c.y + 1.5, x2: c.x + 3, y2: c.y + 1.5, mu: 0.1, beltSpeed: 0 };
          if (kind === 'slope') ent = { id: brainNextId++, kind: 'surface', name: '斜面轨道', x1: c.x - 2.2, y1: c.y - 0.8, x2: c.x + 2.2, y2: c.y + 1.6, mu: 0.15, beltSpeed: 0 };
          if (kind === 'arc') ent = { id: brainNextId++, kind: 'arc', name: '圆弧轨道', cx: c.x, cy: c.y - 0.4, R: 2.4, a1: 180, a2: 270, mu: 0.0 };
          if (kind === 'efield') ent = { id: brainNextId++, kind: 'field', fieldType: 'efield', name: '匀强电场 E', x: c.x - 1.8, y: c.y - 1.5, w: 3.6, h: 3.0, Ex: 6, Ey: 0 };
          if (kind === 'bfield') ent = { id: brainNextId++, kind: 'field', fieldType: 'bfield', name: '匀强磁场 B', x: c.x - 1.8, y: c.y - 1.5, w: 3.8, h: 3.2, B: 1.5 };
          if (kind === 'gravity') ent = { id: brainNextId++, kind: 'field', fieldType: 'gravity', name: '引力天体', x: c.x, y: c.y, GM: 45 };
          if (kind === 'spring') {
            ent = {
              id: brainNextId++, kind: 'spring', name: '轻弹簧', k: 30, l0: 2.2,
              a: { type: 'free', x: c.x - 1.3, y: c.y - 0.5, bodyId: null },
              b: { type: 'free', x: c.x + 1.3, y: c.y - 0.5, bodyId: null }
            };
          }
          if (kind === 'rope') {
            ent = {
              id: brainNextId++, kind: 'rope', name: '轻绳', L: 2.6, lastTension: 0,
              a: { type: 'free', x: c.x, y: c.y - 1.6, bodyId: null },
              b: { type: 'free', x: c.x, y: c.y + 1.0, bodyId: null }
            };
          }
          if (ent) {
            pushBrainUndo();
            brainState.entities.push(ent);
            brainState.selectedId = ent.id;
            saveBrainSnapshot();
            renderBrainInspector();
            updateBrainLint();
            renderBrain();
          }
        });
      });

      // Camera Zoom/Recenter Controls
      const setBrainZoom = (z) => {
        brainState.cam.zoom = Math.max(0.4, Math.min(2.5, z));
        el('brainZoomLabel').textContent = `${Math.round(brainState.cam.zoom * 100)}%`;
        renderBrain();
      };
      el('btnBrainZoomIn').addEventListener('click', () => setBrainZoom(brainState.cam.zoom * 1.2));
      el('btnBrainZoomOut').addEventListener('click', () => setBrainZoom(brainState.cam.zoom / 1.2));
      el('btnBrainRecenter').addEventListener('click', () => {
        brainState.cam = { x: 0, y: 0, zoom: 1.0 };
        el('brainZoomLabel').textContent = '100%';
        renderBrain();
      });
      brainCanvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 0.9;
        setBrainZoom(brainState.cam.zoom * factor);
      }, { passive: false });

      // Toolbar actions
      el('btnBrainLint').addEventListener('click', () => {
        brainState.lintOpen = !brainState.lintOpen;
        el('brainLintDrawer').classList.toggle('hidden', !brainState.lintOpen);
      });
      function syncBrainEnvBtn() {
        const btn = el('btnBrainToggleG');
        const bar = el('brainTopdownBar');
        const inp = el('inpBrainTableMu');
        if (!btn) return;
        if (brainState.topdown) {
          btn.textContent = '俯视桌面';
          btn.className = 'text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-300 transition';
          if (bar) bar.classList.remove('hidden');
          if (inp && document.activeElement !== inp) inp.value = brainState.tableMu || 0;
        } else if (brainState.g > 0) {
          btn.textContent = '侧视 g=10';
          btn.className = 'text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 transition';
          if (bar) bar.classList.add('hidden');
        } else {
          btn.textContent = '无重力';
          btn.className = 'text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-300 transition';
          if (bar) bar.classList.add('hidden');
        }
      }
      if (el('inpBrainTableMu')) {
        el('inpBrainTableMu').addEventListener('input', () => {
          const v = parseFloat(el('inpBrainTableMu').value);
          brainState.tableMu = Number.isFinite(v) ? Math.max(0, Math.min(2, v)) : 0;
          renderBrain();
        });
      }
      el('btnBrainToggleG').addEventListener('click', () => {
        if (!brainState.topdown && brainState.g > 0) {
          brainState.topdown = true;
          brainState.g = 0;
          showToast('已切换到「俯视桌面」：不向下坠落，桌面摩擦 f=μmg 正常生效');
        } else if (brainState.topdown) {
          brainState.topdown = false;
          brainState.g = 0;
          showToast('已切换到「无重力」：纯无外力/理想无摩擦平面');
        } else {
          brainState.topdown = false;
          brainState.g = 10;
          showToast('已切换到「侧视 g=10」：标准竖直重力场');
        }
        syncBrainEnvBtn();
        updateBrainLint();
      });
      if (el('btnBrainUndo')) el('btnBrainUndo').addEventListener('click', brainUndo);
      if (el('btnBrainRedo')) el('btnBrainRedo').addEventListener('click', brainRedo);
      if (el('btnBrainStep')) el('btnBrainStep').addEventListener('click', stepBrainOneFrame);
      if (el('chkBrainLargeFont')) {
        el('chkBrainLargeFont').addEventListener('change', (e) => {
          brainState.largeFont = e.target.checked;
          window.__largeCanvasFont = brainState.largeFont;
          renderBrain();
        });
      }
      if (el('btnExtraStep')) {
        el('btnExtraStep').addEventListener('click', () => {
          extraState.playing = false;
          updateExtraPlayUI();
          extraState.t += 0.04;
          renderExtra();
        });
      }
      document.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        const inBrain = !el('viewBrain').classList.contains('hidden');
        const inExtra = !el('viewExtraLab').classList.contains('hidden');
        const inLab = !el('viewLab').classList.contains('hidden');
        if (!inBrain && !inExtra && !inLab) return;

        if ((e.ctrlKey || e.metaKey) && inBrain) {
          const k = e.key.toLowerCase();
          if (k === 'z' && !e.shiftKey) { e.preventDefault(); brainUndo(); return; }
          if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); brainRedo(); return; }
        }
        if (e.code === 'Space') {
          e.preventDefault();
          if (inBrain) el('btnBrainPlay').click();
          else if (inExtra) el('btnExtraPlay').click();
          else if (inLab) togglePlay();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (inBrain) stepBrainOneFrame();
          else if (inExtra) { extraState.playing = false; updateExtraPlayUI(); extraState.t += 0.04; renderExtra(); }
          else if (inLab) el('btnStepFwd').click();
        } else if (e.key === 'ArrowLeft' && inLab) {
          e.preventDefault();
          el('btnStepBack').click();
        } else if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          if (inBrain) el('btnBrainReset').click();
          else if (inExtra) el('btnExtraRestart').click();
          else if (inLab) el('btnResetTime').click();
        }
      });
      el('btnBrainPlay').addEventListener('click', () => {
        if (!brainState.playing && brainState.t < 0.01) saveBrainSnapshot();
        brainState.playing = !brainState.playing;
        updateBrainPlayUI();
      });
      el('btnBrainReset').addEventListener('click', () => {
        if (brainState.t > 0.15) {
          const nextPrev = {};
          for (const b of brainState.entities.filter(e => e.kind === 'body')) {
            if (b.trail && b.trail.length > 2) nextPrev[b.id] = b.trail.slice();
          }
          brainState.prevTrails = nextPrev;
          if (el('btnBrainClearGhost')) el('btnBrainClearGhost').classList.toggle('hidden', Object.keys(nextPrev).length === 0);
        }
        brainState.playing = false;
        brainState.t = 0;
        brainState.events = []; brainState.history = {}; brainState.ripples = []; brainState.welds = []; brainState.lastEvT = -1;
        if (brainState.snapshot) brainState.entities = JSON.parse(brainState.snapshot);
        updateBrainPlayUI(); renderBrainInspector(); updateBrainLint(); renderBrain(); renderBrainChart();
      });
      el('btnBrainDemo').addEventListener('click', loadBrainDemo);
      el('btnBrainClear').addEventListener('click', () => {
        if (brainState.entities.length > 0) pushBrainUndo();
        brainState.playing = false; brainState.t = 0;
        brainState.prevTrails = {}; brainState.ripples = []; brainState.welds = [];
        if (el('btnBrainClearGhost')) el('btnBrainClearGhost').classList.add('hidden');
        brainState.entities = []; brainState.selectedId = null;
        brainState.snapshot = '[]';
        updateBrainPlayUI(); renderBrainInspector(); updateBrainLint(); renderBrain();
      });
      if (el('btnBrainDup')) {
        el('btnBrainDup').addEventListener('click', () => {
          const src = brainState.entities.find(e => e.id === brainState.selectedId);
          if (!src) return;
          const copy = JSON.parse(JSON.stringify(src));
          copy.id = brainNextId++;
          copy.name = `${src.name} 副本`;
          if (copy.kind === 'body') { copy.x += 0.9; copy.y -= 0.1; copy.trail = []; }
          else if (copy.kind === 'surface') { copy.x1 += 0.5; copy.y1 += 0.5; copy.x2 += 0.5; copy.y2 += 0.5; }
          else if (copy.kind === 'arc') { copy.cx += 0.6; copy.cy += 0.4; }
          else if (copy.kind === 'field') { copy.x += 0.6; copy.y += 0.6; }
          pushBrainUndo();
          brainState.entities.push(copy);
          brainState.selectedId = copy.id;
          saveBrainSnapshot(); renderBrainInspector(); updateBrainLint(); renderBrain();
          showToast(`已复制「${src.name}」`);
        });
      }
      el('btnBrainDelete').addEventListener('click', () => {
        if (brainState.selectedId == null) return;
        pushBrainUndo();
        brainState.entities = brainState.entities.filter(e => e.id !== brainState.selectedId);
        brainState.selectedId = null;
        saveBrainSnapshot(); renderBrainInspector(); updateBrainLint(); renderBrain();
      });
      el('brainSpeedInput').addEventListener('input', e => {
        const v = parseFloat(e.target.value);
        if (!Number.isNaN(v)) brainState.speed = Math.max(0.05, Math.min(3, v));
      });

      // Find nearest magnetic snap target for spring ends or surface ends
      function findSnapTarget(wx, wy, mode, ignoreId) {
        let best = null, bestD = SNAP_RADIUS;
        if (mode === 'spring_end') {
          for (const b of brainState.entities.filter(e => e.kind === 'body')) {
            const d = Math.hypot(wx - b.x, wy - b.y);
            if (d < bestD + b.r) {
              bestD = d;
              best = { kind: 'body', id: b.id, x: b.x, y: b.y, label: b.name };
            }
          }
        }
        if (mode === 'surface_end' || !best) {
          for (const sf of brainState.entities.filter(e => e.kind === 'surface' && e.id !== ignoreId)) {
            const d1 = Math.hypot(wx - sf.x1, wy - sf.y1);
            if (d1 < bestD) { bestD = d1; best = { kind: 'surface_pt', id: sf.id, part: 'p1', x: sf.x1, y: sf.y1, label: sf.name }; }
            const d2 = Math.hypot(wx - sf.x2, wy - sf.y2);
            if (d2 < bestD) { bestD = d2; best = { kind: 'surface_pt', id: sf.id, part: 'p2', x: sf.x2, y: sf.y2, label: sf.name }; }
          }
          // Also snap to circular arc endpoints (a1/a2) and cardinal tangent points (bottom/top/left/right)
          for (const arc of brainState.entities.filter(e => e.kind === 'arc' && e.id !== ignoreId)) {
            const span = arcSpanDeg(arc.a1, arc.a2);
            const pts = [
              { x: arc.cx, y: arc.cy + arc.R, label: `${arc.name}底端切点` },
              { x: arc.cx, y: arc.cy - arc.R, label: `${arc.name}最高点` },
              { x: arc.cx - arc.R, y: arc.cy, label: `${arc.name}左切点` },
              { x: arc.cx + arc.R, y: arc.cy, label: `${arc.name}右切点` }
            ];
            if (span < 359) {
              pts.push(
                { x: arc.cx + Math.cos(arc.a1 * Math.PI / 180) * arc.R, y: arc.cy - Math.sin(arc.a1 * Math.PI / 180) * arc.R, label: `${arc.name}端点` },
                { x: arc.cx + Math.cos(arc.a2 * Math.PI / 180) * arc.R, y: arc.cy - Math.sin(arc.a2 * Math.PI / 180) * arc.R, label: `${arc.name}端点` }
              );
            }
            for (const pt of pts) {
              const da = Math.hypot(wx - pt.x, wy - pt.y);
              if (da < bestD) { bestD = da; best = { kind: 'arc_pt', id: arc.id, x: pt.x, y: pt.y, label: pt.label }; }
            }
          }
        }
        return best;
      }

      const brainPx = (e) => {
        const rect = brainCanvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };
      brainCanvas.addEventListener('pointerdown', (e) => {
        const px = brainPx(e);
        const p = bPxToWorld(px.x, px.y);
        brainState.drag = null;
        brainState.snapTarget = null;

        // 0. Hit-test arc angle endpoint handles (a1, a2) only
        for (const arc of [...brainState.entities].reverse().filter(x => x.kind === 'arc')) {
          const span = arcSpanDeg(arc.a1, arc.a2);
          if (!brainState.playing && span < 359) {
            const x1 = arc.cx + Math.cos(arc.a1 * Math.PI / 180) * arc.R, y1 = arc.cy - Math.sin(arc.a1 * Math.PI / 180) * arc.R;
            const x2 = arc.cx + Math.cos(arc.a2 * Math.PI / 180) * arc.R, y2 = arc.cy - Math.sin(arc.a2 * Math.PI / 180) * arc.R;
            if (Math.hypot(p.x - x1, p.y - y1) < 0.42) {
              brainState.selectedId = arc.id;
              brainState.drag = { id: arc.id, part: 'arcA1' };
              renderBrainInspector(); renderBrain(); return;
            }
            if (Math.hypot(p.x - x2, p.y - y2) < 0.42) {
              brainState.selectedId = arc.id;
              brainState.drag = { id: arc.id, part: 'arcA2' };
              renderBrainInspector(); renderBrain(); return;
            }
          }
        }
        // 1. Hit-test BOTH spring/rope endpoint balls first!
        for (const lnRaw of [...brainState.entities].reverse().filter(x => x.kind === 'spring' || x.kind === 'rope')) {
          const ln = lnRaw.kind === 'rope' ? normalizeRope(lnRaw) : normalizeSpring(lnRaw);
          const pa = getSpringEndPos(ln.a), pb = getSpringEndPos(ln.b);
          if (Math.hypot(p.x - pa.x, p.y - pa.y) < 0.40) {
            brainState.selectedId = ln.id;
            brainState.drag = { id: ln.id, part: 'spA' };
            break;
          }
          if (Math.hypot(p.x - pb.x, p.y - pb.y) < 0.40) {
            brainState.selectedId = ln.id;
            brainState.drag = { id: ln.id, part: 'spB' };
            break;
          }
        }
        // 2. Bodies (ball radius or block AABB) — higher priority than arc/tube walls so balls inside tubes are always clickable!
        if (!brainState.drag) {
          for (const b of [...brainState.entities].reverse().filter(x => x.kind === 'body')) {
            const hit = bodyShape(b) === 'block'
              ? (Math.abs(p.x - b.x) <= bodyHalfSize(b).hw + 0.14 && Math.abs(p.y - b.y) <= bodyHalfSize(b).hh + 0.14)
              : (Math.hypot(p.x - b.x, p.y - b.y) < Math.max(0.5, (b.r || 0.34) + 0.14));
            if (hit) {
              brainState.selectedId = b.id;
              brainState.drag = { id: b.id, part: 'body', ox: b.x - p.x, oy: b.y - p.y };
              break;
            }
          }
        }
        // 2.5 Arc / tube body (center or rim) — checked after bodies
        if (!brainState.drag) {
          for (const arc of [...brainState.entities].reverse().filter(x => x.kind === 'arc')) {
            const d = Math.hypot(p.x - arc.cx, p.y - arc.cy);
            const rimTol = arc.mode === 'tube' ? Math.max(0.32, (arc.tubeW || 0.74) / 2 + 0.08) : 0.28;
            if (d < 0.55 || Math.abs(d - arc.R) < rimTol) {
              brainState.selectedId = arc.id;
              brainState.drag = { id: arc.id, part: 'arc', ox: arc.cx - p.x, oy: arc.cy - p.y };
              break;
            }
          }
        }
        const distToSeg = (px, py, x1, y1, x2, y2) => {
          const vx = x2 - x1, vy = y2 - y1;
          const len2 = vx * vx + vy * vy;
          if (len2 < 1e-6) return Math.hypot(px - x1, py - y1);
          const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / len2));
          return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
        };
        // 2.6 Spring / rope middle segment -> drag whole connected assembly rigidly!
        if (!brainState.drag) {
          for (const lnRaw of [...brainState.entities].reverse().filter(x => x.kind === 'spring' || x.kind === 'rope')) {
            const ln = lnRaw.kind === 'rope' ? normalizeRope(lnRaw) : normalizeSpring(lnRaw);
            const pa = getSpringEndPos(ln.a), pb = getSpringEndPos(ln.b);
            if (distToSeg(p.x, p.y, pa.x, pa.y, pb.x, pb.y) < 0.32) {
              brainState.selectedId = ln.id;
              // Collect connected bodies & free endpoints via BFS over springs/ropes/welds
              const bodyIds = new Set();
              const freeEnds = [];
              const addFree = (ec) => { if (ec && ec.type !== 'body') freeEnds.push({ ref: ec, x: ec.x, y: ec.y }); };
              const qBodies = [];
              const pushBody = (bid) => { if (bid && !bodyIds.has(bid)) { bodyIds.add(bid); qBodies.push(bid); } };
              if (ln.a.type === 'body') pushBody(ln.a.bodyId); else addFree(ln.a);
              if (ln.b.type === 'body') pushBody(ln.b.bodyId); else addFree(ln.b);
              const visitedLinks = new Set([ln.id]);
              while (qBodies.length > 0) {
                const curId = qBodies.shift();
                for (const other of brainState.entities) {
                  if ((other.kind === 'spring' || other.kind === 'rope') && !visitedLinks.has(other.id)) {
                    const oln = other.kind === 'rope' ? normalizeRope(other) : normalizeSpring(other);
                    if ((oln.a.type === 'body' && oln.a.bodyId === curId) || (oln.b.type === 'body' && oln.b.bodyId === curId)) {
                      visitedLinks.add(other.id);
                      if (oln.a.type === 'body') pushBody(oln.a.bodyId); else addFree(oln.a);
                      if (oln.b.type === 'body') pushBody(oln.b.bodyId); else addFree(oln.b);
                    }
                  }
                }
                for (const w of brainState.welds || []) {
                  if (w.aId === curId) pushBody(w.bId);
                  if (w.bId === curId) pushBody(w.aId);
                }
              }
              const bodySnaps = [];
              for (const bid of bodyIds) {
                const bObj = brainState.entities.find(x => x.id === bid);
                if (bObj) bodySnaps.push({ ref: bObj, x: bObj.x, y: bObj.y });
              }
              brainState.drag = { id: ln.id, part: 'link_group', startPx: p.x, startPy: p.y, bodySnaps, freeEnds };
              break;
            }
          }
        }
        // 3. Surface endpoints (resize/rotate/snap) & segment body (translate rigidly)
        if (!brainState.drag) {
          for (const sf of [...brainState.entities].reverse().filter(x => x.kind === 'surface')) {
            if (Math.hypot(p.x - sf.x1, p.y - sf.y1) < 0.38) {
              brainState.selectedId = sf.id; brainState.drag = { id: sf.id, part: 'p1' }; break;
            }
            if (Math.hypot(p.x - sf.x2, p.y - sf.y2) < 0.38) {
              brainState.selectedId = sf.id; brainState.drag = { id: sf.id, part: 'p2' }; break;
            }
            if (distToSeg(p.x, p.y, sf.x1, sf.y1, sf.x2, sf.y2) < 0.30) {
              brainState.selectedId = sf.id;
              brainState.drag = { id: sf.id, part: 'surface_body', startPx: p.x, startPy: p.y, x1: sf.x1, y1: sf.y1, x2: sf.x2, y2: sf.y2 };
              break;
            }
          }
        }
        // 4. Fields
        if (!brainState.drag) {
          for (const f of [...brainState.entities].reverse().filter(x => x.kind === 'field')) {
            if (f.fieldType === 'gravity' && Math.hypot(p.x - f.x, p.y - f.y) < 0.55) {
              brainState.selectedId = f.id; brainState.drag = { id: f.id, part: 'field', ox: f.x - p.x, oy: f.y - p.y }; break;
            } else if (f.fieldType !== 'gravity' && p.x >= f.x && p.x <= f.x + f.w && p.y >= f.y && p.y <= f.y + f.h) {
              brainState.selectedId = f.id; brainState.drag = { id: f.id, part: 'field', ox: f.x - p.x, oy: f.y - p.y }; break;
            }
          }
        }
        // 5. Empty space -> Pan camera!
        if (!brainState.drag) {
          brainState.drag = { part: 'pan', startPxX: px.x, startPxY: px.y, startCamX: brainState.cam.x, startCamY: brainState.cam.y };
        } else {
          pushBrainUndo();
        }
        e.preventDefault();
        brainCanvas.setPointerCapture(e.pointerId);
        brainCanvas.style.cursor = 'grabbing';
        renderBrainInspector();
        renderBrain();
      });

      brainCanvas.addEventListener('pointermove', (e) => {
        if (!brainState.drag) return;
        const px = brainPx(e);
        if (brainState.drag.part === 'pan') {
          brainState.cam.x = brainState.drag.startCamX + (px.x - brainState.drag.startPxX);
          brainState.cam.y = brainState.drag.startCamY + (px.y - brainState.drag.startPxY);
          renderBrain();
          return;
        }
        const p = bPxToWorld(px.x, px.y);
        const ent = brainState.entities.find(it => it.id === brainState.drag.id);
        if (!ent) return;

        if (brainState.drag.part === 'body') {
          let bx = p.x + brainState.drag.ox, by = p.y + brainState.drag.oy;
          const hsEnt = bodyHalfSize(ent);
          // Gently snap body flush onto nearby track OR top face of another plank/block
          let bestD = 0.34, snapX = bx, snapY = by;
          for (const sf of brainState.entities.filter(it => it.kind === 'surface')) {
            const sdx = sf.x2 - sf.x1, sdy = sf.y2 - sf.y1;
            const len2 = sdx * sdx + sdy * sdy;
            if (len2 < 1e-5) continue;
            const u = Math.max(0, Math.min(1, ((bx - sf.x1) * sdx + (by - sf.y1) * sdy) / len2));
            const cx = sf.x1 + u * sdx, cy = sf.y1 + u * sdy;
            const nxRaw = bx - cx, nyRaw = by - cy;
            const d = Math.hypot(nxRaw, nyRaw);
            const nx = d > 1e-4 ? nxRaw / d : 0, ny = d > 1e-4 ? nyRaw / d : -1;
            const effR = bodyShape(ent) === 'block' ? (Math.abs(nx) * hsEnt.hw + Math.abs(ny) * hsEnt.hh) : hsEnt.hh;
            const gap = Math.abs(d - effR);
            if (gap < bestD && d > 1e-4) {
              bestD = gap;
              snapX = cx + nx * effR;
              snapY = cy + ny * effR;
            }
          }
          for (const ob of brainState.entities.filter(it => it.kind === 'body' && it.id !== ent.id && bodyShape(it) === 'block')) {
            const hOb = bodyHalfSize(ob);
            if (Math.abs(bx - ob.x) <= hOb.hw + hsEnt.hw * 0.6) {
              const targetY = ob.y - hOb.hh - hsEnt.hh;
              const gapY = Math.abs(by - targetY);
              if (gapY < bestD) {
                bestD = gapY;
                snapX = bx;
                snapY = targetY;
              }
            }
          }
          for (const arc of brainState.entities.filter(it => it.kind === 'arc')) {
            const dx = bx - arc.cx, dy = by - arc.cy;
            const d = Math.hypot(dx, dy);
            if (d < 1e-4) continue;
            const targetR = (arc.mode === 'tube') ? arc.R : ((arc.mode === 'outer') ? arc.R + hsEnt.hh : arc.R - hsEnt.hh);
            const gapR = Math.abs(d - targetR);
            if (gapR < Math.max(bestD, arc.mode === 'tube' ? 0.55 : 0.34)) {
              bestD = gapR;
              snapX = arc.cx + (dx / d) * targetR;
              snapY = arc.cy + (dy / d) * targetR;
            }
          }
          // Smart Alignment & Midpoint Bisector Guides (Figma-style)
          const guides = [];
          const flushSnapped = bestD < 0.34;
          const otherBodies = brainState.entities.filter(it => it.kind === 'body' && it.id !== ent.id);
          const hSurfs = brainState.entities.filter(it => it.kind === 'surface' && Math.abs(it.y1 - it.y2) < 0.08);
          const vSurfs = brainState.entities.filter(it => it.kind === 'surface' && Math.abs(it.x1 - it.x2) < 0.08);

          // Vertical guide (X align)
          let bestXd = 0.24, guideX = null;
          for (const ob of otherBodies) {
            const dx = Math.abs(snapX - ob.x);
            if (dx < bestXd) { bestXd = dx; guideX = { axis: 'x', val: ob.x, color: '#0ea5e9', label: '竖直对齐' }; }
          }
          for (let i = 0; i < otherBodies.length; i++) {
            for (let j = i + 1; j < otherBodies.length; j++) {
              const mx = 0.5 * (otherBodies[i].x + otherBodies[j].x);
              const dx = Math.abs(snapX - mx);
              if (dx < bestXd) { bestXd = dx; guideX = { axis: 'x', val: mx, color: '#0d9488', label: '等距中点' }; }
            }
          }
          for (let i = 0; i < vSurfs.length; i++) {
            for (let j = i + 1; j < vSurfs.length; j++) {
              const mx = 0.5 * (vSurfs[i].x1 + vSurfs[j].x1);
              if (Math.abs(vSurfs[i].x1 - vSurfs[j].x1) > 0.5) {
                const dx = Math.abs(snapX - mx);
                if (dx < bestXd) { bestXd = dx; guideX = { axis: 'x', val: mx, color: '#0d9488', label: '两轨平分' }; }
              }
            }
          }
          if (guideX) { snapX = guideX.val; guides.push(guideX); }

          // Horizontal guide (Y align & two-track bisector) — only when not flush-snapped to a surface
          if (!flushSnapped) {
            let bestYd = 0.26, guideY = null;
            for (const ob of otherBodies) {
              const dy = Math.abs(snapY - ob.y);
              if (dy < bestYd) { bestYd = dy; guideY = { axis: 'y', val: ob.y, color: '#0ea5e9', label: '水平对齐' }; }
            }
            for (let i = 0; i < otherBodies.length; i++) {
              for (let j = i + 1; j < otherBodies.length; j++) {
                const my = 0.5 * (otherBodies[i].y + otherBodies[j].y);
                if (Math.abs(otherBodies[i].y - otherBodies[j].y) > 0.5) {
                  const dy = Math.abs(snapY - my);
                  if (dy < bestYd) { bestYd = dy; guideY = { axis: 'y', val: my, color: '#0d9488', label: '等距中点' }; }
                }
              }
            }
            for (let i = 0; i < hSurfs.length; i++) {
              for (let j = i + 1; j < hSurfs.length; j++) {
                const my = 0.5 * (hSurfs[i].y1 + hSurfs[j].y1);
                if (Math.abs(hSurfs[i].y1 - hSurfs[j].y1) > 0.5) {
                  const dy = Math.abs(snapY - my);
                  if (dy < bestYd) { bestYd = dy; guideY = { axis: 'y', val: my, color: '#0d9488', label: '两轨平分中线' }; }
                }
              }
            }
            if (guideY) { snapY = guideY.val; guides.push(guideY); }
          }
          brainState.alignGuides = guides;
          ent.x = snapX; ent.y = snapY; ent.trail = [];
          if (!brainState.playing && brainState.t < 0.01) { ent.vx = 0; ent.vy = 0; }
          brainState.snapTarget = null;
        } else if (brainState.drag.part === 'p1' || brainState.drag.part === 'p2') {
          const snap = findSnapTarget(p.x, p.y, 'surface_end', ent.id);
          brainState.snapTarget = snap;
          let nx = p.x, ny = p.y;
          brainState.angleSnapLabel = null;
          if (!snap) {
            const ax = brainState.drag.part === 'p1' ? ent.x2 : ent.x1;
            const ay = brainState.drag.part === 'p1' ? ent.y2 : ent.y1;
            const dx = nx - ax, dy = ny - ay;
            const len = Math.hypot(dx, dy);
            if (len > 0.25) {
              const deg = Math.atan2(dy, dx) * 180 / Math.PI;
              const absDeg = Math.abs(deg);
              const targets = [
                { t: 0, tol: 6, lbl: '水平 0°' },
                { t: 180, tol: 6, lbl: '水平 0°' },
                { t: 90, tol: 6, lbl: '竖直 90°' },
                { t: 30, tol: 3, lbl: '30°' },
                { t: 37, tol: 3, lbl: '37°' },
                { t: 45, tol: 3, lbl: '45°' },
                { t: 53, tol: 3, lbl: '53°' },
                { t: 60, tol: 3, lbl: '60°' }
              ];
              for (const item of targets) {
                if (Math.abs(absDeg - item.t) <= item.tol) {
                  const sDeg = deg < 0 ? -item.t : item.t;
                  const rad = sDeg * Math.PI / 180;
                  nx = ax + Math.cos(rad) * len;
                  ny = ay + Math.sin(rad) * len;
                  if (item.t === 0 || item.t === 180) ny = ay;
                  if (item.t === 90) nx = ax;
                  brainState.angleSnapLabel = item.lbl;
                  break;
                }
              }
            }
          }
          if (snap) { nx = snap.x; ny = snap.y; }
          if (brainState.drag.part === 'p1') { ent.x1 = nx; ent.y1 = ny; }
          else { ent.x2 = nx; ent.y2 = ny; }
        } else if (brainState.drag.part === 'spA' || brainState.drag.part === 'spB') {
          const ln = ent.kind === 'rope' ? normalizeRope(ent) : normalizeSpring(ent);
          const endCfg = brainState.drag.part === 'spA' ? ln.a : ln.b;
          endCfg.type = 'free'; endCfg.bodyId = null;
          endCfg.x = p.x; endCfg.y = p.y;
          brainState.snapTarget = findSnapTarget(p.x, p.y, 'spring_end', ent.id);
        } else if (brainState.drag.part === 'arcA1' || brainState.drag.part === 'arcA2') {
          let deg = (Math.atan2(-(p.y - ent.cy), p.x - ent.cx) * 180) / Math.PI;
          if (deg < 0) deg += 360;
          // Soft snap to Gaokao special angles (±4°)
          const special = [0, 30, 37, 45, 53, 60, 90, 120, 127, 143, 150, 180, 210, 217, 233, 240, 270, 300, 307, 323, 330, 360];
          for (const sa of special) {
            if (Math.abs(deg - sa) <= 4) { deg = sa === 360 ? 0 : sa; break; }
          }
          deg = Math.round(deg);
          if (brainState.drag.part === 'arcA1') ent.a1 = deg;
          else ent.a2 = deg;
          brainState.snapTarget = null;
        } else if (brainState.drag.part === 'arc') {
          let ncx = p.x + brainState.drag.ox, ncy = p.y + brainState.drag.oy;
          let cSnap = null, bestCd = 0.55;
          for (const oArc of brainState.entities.filter(it => it.kind === 'arc' && it.id !== ent.id)) {
            const cd = Math.hypot(ncx - oArc.cx, ncy - oArc.cy);
            if (cd < bestCd) {
              bestCd = cd;
              ncx = oArc.cx; ncy = oArc.cy;
              cSnap = { kind: 'arc_center', id: oArc.id, x: oArc.cx, y: oArc.cy, label: oArc.name };
            }
          }
          if (!cSnap) {
            const cardOffsets = [
              { ox: 0, oy: ent.R, label: '底端切点' },
              { ox: 0, oy: -ent.R, label: '顶端切点' },
              { ox: -ent.R, oy: 0, label: '左切点' },
              { ox: ent.R, oy: 0, label: '右切点' }
            ];
            let bestTd = 0.52;
            for (const sf of brainState.entities.filter(it => it.kind === 'surface')) {
              const sPts = [{ x: sf.x1, y: sf.y1 }, { x: sf.x2, y: sf.y2 }];
              for (const sp of sPts) {
                for (const co of cardOffsets) {
                  const tx = ncx + co.ox, ty = ncy + co.oy;
                  const td = Math.hypot(tx - sp.x, ty - sp.y);
                  if (td < bestTd) {
                    bestTd = td;
                    ncx = sp.x - co.ox; ncy = sp.y - co.oy;
                    cSnap = { kind: 'arc_tangent', x: sp.x, y: sp.y, cx: ncx, cy: ncy, label: `${sf.name}端点 ↔ ${co.label}` };
                  }
                }
              }
            }
          }
          ent.cx = ncx; ent.cy = ncy;
          brainState.snapTarget = cSnap;
        } else if (brainState.drag.part === 'surface_body') {
          const dx = p.x - brainState.drag.startPx;
          const dy = p.y - brainState.drag.startPy;
          ent.x1 = brainState.drag.x1 + dx;
          ent.y1 = brainState.drag.y1 + dy;
          ent.x2 = brainState.drag.x2 + dx;
          ent.y2 = brainState.drag.y2 + dy;
          brainState.snapTarget = null;
          brainState.angleSnapLabel = null;
        } else if (brainState.drag.part === 'link_group') {
          const dx = p.x - brainState.drag.startPx;
          const dy = p.y - brainState.drag.startPy;
          for (const bs of brainState.drag.bodySnaps || []) {
            bs.ref.x = bs.x + dx;
            bs.ref.y = bs.y + dy;
          }
          for (const fe of brainState.drag.freeEnds || []) {
            fe.ref.x = fe.x + dx;
            fe.ref.y = fe.y + dy;
          }
          brainState.snapTarget = null;
        } else if (brainState.drag.part === 'field') {
          ent.x = p.x + brainState.drag.ox; ent.y = p.y + brainState.drag.oy;
          brainState.snapTarget = null;
        }
        saveBrainSnapshot();
        renderBrain();
      });

      brainCanvas.addEventListener('pointerup', () => {
        if (brainState.drag && brainState.snapTarget) {
          const ent = brainState.entities.find(it => it.id === brainState.drag.id);
          const snap = brainState.snapTarget;
          if (ent && (brainState.drag.part === 'spA' || brainState.drag.part === 'spB')) {
            const isRope = ent.kind === 'rope';
            const ln = isRope ? normalizeRope(ent) : normalizeSpring(ent);
            const endCfg = brainState.drag.part === 'spA' ? ln.a : ln.b;
            const kindLabel = isRope ? '轻绳' : '弹簧';
            if (snap.kind === 'body') {
              endCfg.type = 'body'; endCfg.bodyId = snap.id;
              showToast(`${kindLabel}端点已连接到「${snap.label}」`);
            } else {
              endCfg.type = 'free'; endCfg.bodyId = null; endCfg.x = snap.x; endCfg.y = snap.y;
              showToast(`${kindLabel}端点已吸附到「${snap.label}」端点`);
            }
          } else if (ent && (brainState.drag.part === 'p1' || brainState.drag.part === 'p2') && (snap.kind === 'surface_pt' || snap.kind === 'arc_pt')) {
            if (brainState.drag.part === 'p1') { ent.x1 = snap.x; ent.y1 = snap.y; }
            else { ent.x2 = snap.x; ent.y2 = snap.y; }
            showToast(`轨道已无缝拼接到「${snap.label}」`);
          } else if (ent && brainState.drag.part === 'arc' && snap.kind === 'arc_center') {
            ent.cx = snap.x; ent.cy = snap.y;
            showToast('已精准对齐同心圆圆心');
          } else if (ent && brainState.drag.part === 'arc' && snap.kind === 'arc_tangent') {
            ent.cx = snap.cx; ent.cy = snap.cy;
            showToast(`圆环已相切吸附：${snap.label}`);
          }
          saveBrainSnapshot();
          renderBrainInspector();
          updateBrainLint();
        }
        brainState.drag = null;
        brainState.snapTarget = null;
        brainState.angleSnapLabel = null;
        brainState.alignGuides = [];
        brainCanvas.style.cursor = 'grab';
        renderBrain();
      });

      const origTickBrain = tick;
      tick = function(ts) {
        if (brainState.lastTs === null) brainState.lastTs = ts;
        const dt = Math.min(0.05, (ts - brainState.lastTs) / 1000);
        brainState.lastTs = ts;
        if (!el('viewBrain').classList.contains('hidden') && brainState.playing) {
          stepBrainPhysics(dt * brainState.speed);
          brainState.ripples.forEach(rp => { rp.r += dt * 2.4; rp.alpha -= dt * 1.9; });
          brainState.ripples = brainState.ripples.filter(rp => rp.alpha > 0.04);
          updateBrainPlayUI();
          if (brainState.selectedId) {
            const selEnt = brainState.entities.find(x => x.id === brainState.selectedId);
            if (selEnt && selEnt.kind === 'body') {
              const infoBox = el('brainInspector').querySelector('.bg-indigo-50\\/70');
              if (infoBox) {
                const spd = Math.hypot(selEnt.vx, selEnt.vy);
                infoBox.innerHTML = `状态：${selEnt.statusText || '静止'}<br/>速率：${spd.toFixed(2)} m/s<br/><span class="text-[10px] text-slate-600">${formatBrainForceSummary(selEnt)}</span>`;
              }
            }
          }
          renderBrain();
          renderBrainChart();
        }
        origTickBrain(ts);
      };

      window.addEventListener('resize', () => {
        if (!el('viewBrain').classList.contains('hidden')) renderBrain();
      });

      window.__getBrainDiagSnapshot = () => {
        const bodies = brainState.entities.filter(e => e.kind === 'body');
        const arcs = brainState.entities.filter(e => e.kind === 'arc');
        const surfaces = brainState.entities.filter(e => e.kind === 'surface');
        const springs = brainState.entities.filter(e => e.kind === 'spring');
        const ropes = brainState.entities.filter(e => e.kind === 'rope');
        const fields = brainState.entities.filter(e => e.kind === 'field');
        return {
          t: brainState.t,
          g: brainState.g,
          events: (brainState.events || []).slice(-6),
          bodies: bodies.map(b => ({ id: b.id, name: b.name, shape: b.shape || 'ball', x: b.x, y: b.y, vx: b.vx, vy: b.vy, m: b.mass || 1, q: b.q || 0, r: b.r || 0.34, w: b.w || 0.8, h: b.h || 0.5, mu: b.mu || 0, Fexpr: b.Fexpr || '', status: b.statusText || '' })),
          arcs: arcs.map(a => ({ id: a.id, name: a.name, mode: a.mode || 'inner', cx: a.cx, cy: a.cy, R: a.R, tubeW: a.tubeW || 0, a1: a.a1, a2: a.a2, mu: a.mu || 0 })),
          surfaces: surfaces.map(s => ({ id: s.id, name: s.name, x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2, mu: s.mu || 0, beltSpeed: s.beltSpeed || 0 })),
          springs: springs.map(s => ({ id: s.id, name: s.name, k: s.k, l0: s.l0 })),
          ropes: ropes.map(r => ({ id: r.id, name: r.name, L: r.L, lastTension: r.lastTension || 0 })),
          fields: fields.map(f => ({ id: f.id, name: f.name, fieldType: f.fieldType, Ex: f.Ex || 0, Ey: f.Ey || 0, B: f.B || 0, GM: f.GM || 0 }))
        };
      };

      window.addEventListener('load', () => {
        loadBrainDemo();

        renderExtraModulesGrid();
        renderFeaturedPlazaGrid();

        renderHomeGrid();
        const hadBrainHash = tryLoadBrainHash();
        const hadHash = (location.hash || '').includes('cfg=');
        tryLoadFromHash();
        recompute(true);
        if (hadBrainHash) {
          showView('brain');
          renderBrainInspector(); updateBrainLint(); renderBrain();
        } else if (hadHash) {
          const cat = findCategoryOfPreset(state.activePreset || 'incline_to_flat');
          renderCategoryBar(cat);
          showView('lab');
        } else {
          showView('home');
        }
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      });
    })();

(function () {
      const AI_STORE_KEY = 'physics_ai_cfg_v1';
      const AI_PRESETS = {
        deepseek: { label: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
        kimi: { label: 'Kimi', baseUrl: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
        qwen: { label: '通义千问', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
        zhipu: { label: '智谱 GLM', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4-flash' },
        custom: { label: '自定义', baseUrl: '', model: '' }
      };

      const $id = id => document.getElementById(id);
      let activeMode = 'brain';
      let lastSnapshotText = '';

      function loadAiCfg() {
        try {
          const raw = localStorage.getItem(AI_STORE_KEY);
          if (raw) {
            const p = JSON.parse(raw);
            return { preset: p.preset || 'deepseek', baseUrl: p.baseUrl || AI_PRESETS.deepseek.baseUrl, model: p.model || AI_PRESETS.deepseek.model, apiKey: p.apiKey || '' };
          }
        } catch (e) {}
        return { preset: 'deepseek', baseUrl: AI_PRESETS.deepseek.baseUrl, model: AI_PRESETS.deepseek.model, apiKey: '' };
      }

      function saveAiCfg(cfg) {
        try { localStorage.setItem(AI_STORE_KEY, JSON.stringify(cfg)); } catch (e) {}
        syncCfgStatusUI();
      }

      function syncCfgStatusUI() {
        const cfg = loadAiCfg();
        const st = $id('aiCfgStatusText');
        if (!st) return;
        if (cfg.apiKey && cfg.baseUrl && cfg.model) {
          const label = AI_PRESETS[cfg.preset]?.label || '自定义';
          st.textContent = `已配置：${label} · ${cfg.model}（仅存本地）`;
          st.className = 'text-[11px] text-emerald-600 font-medium truncate';
        } else {
          st.textContent = '未配置 Key · 默认提供免 Key 本地定量诊断';
          st.className = 'text-[11px] text-slate-500 truncate';
        }
        if ($id('aiBaseUrlInput')) $id('aiBaseUrlInput').value = cfg.baseUrl || '';
        if ($id('aiModelInput')) $id('aiModelInput').value = cfg.model || '';
        if ($id('aiApiKeyInput')) $id('aiApiKeyInput').value = cfg.apiKey || '';
      }

      function escHtml(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      }

      function formatSimpleMd(md) {
        let html = escHtml(md);
        html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');
        html = html.replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-slate-200/70 text-[11px] font-mono">$1</code>');
        html = html.replace(/^### (.+)$/gm, '<div class="font-bold text-slate-900 mt-2 mb-0.5">$1</div>');
        html = html.replace(/^## (.+)$/gm, '<div class="font-bold text-slate-900 mt-2 mb-0.5">$1</div>');
        html = html.replace(/^- (.+)$/gm, '<div class="pl-3 relative"><span class="absolute left-0 text-violet-500">•</span>$1</div>');
        html = html.replace(/\n{2,}/g, '</div><div class="mt-2">');
        html = html.replace(/\n/g, '<br/>');
        return `<div>${html}</div>`;
      }

      function detectModeFromDOM() {
        const vb = $id('viewBrain'), ve = $id('viewExtraLab'), vl = $id('viewLab');
        if (vb && !vb.classList.contains('hidden')) return 'brain';
        if (ve && !ve.classList.contains('hidden')) return 'extra';
        if (vl && !vl.classList.contains('hidden')) return 'lab';
        return 'brain';
      }

      function collectLocalDiagnostics(mode) {
        const cards = [];
        const lines = [];

        if (mode === 'extra') {
          const title = ($id('extraHeaderTitle')?.textContent || '拓展专题').trim();
          const sub = ($id('extraHeaderSub')?.textContent || '').trim();
          const badge = ($id('extraStatusBadge')?.textContent || '').trim();
          const formula = ($id('extraFormulaNote')?.innerText || '').trim();
          lines.push(`模式：${sub || '拓展专题'} | 模型：${title}`);
          if (badge) lines.push(`当前状态：${badge}`);
          if (formula) lines.push(`核心原理：${formula}`);

          const readoutEls = Array.from(document.querySelectorAll('#extraReadouts > div'));
          const metrics = readoutEls.map(d => {
            const parts = Array.from(d.children).map(c => c.textContent.trim()).filter(Boolean);
            return parts.length >= 2 ? { label: parts[0], value: parts[1] } : null;
          }).filter(Boolean);

          const paramEls = Array.from(document.querySelectorAll('#extraControls label, #extraControls [data-extra-param]'));
          const pText = Array.from(document.querySelectorAll('#extraControls input[type="number"]')).map(inp => {
            const wrap = inp.closest('div')?.parentElement;
            const lbl = wrap?.querySelector('span')?.textContent?.trim() || inp.id || '参数';
            return `${lbl}: ${inp.value}`;
          });
          if (pText.length) lines.push(`当前参数：${pText.join('，')}`);
          if (metrics.length) lines.push(`实时读数：${metrics.map(m => `${m.label}=${m.value}`).join('，')}`);

          cards.push({ title: `${title}${badge ? ' · ' + badge : ''}`, tone: 'violet', body: metrics.length ? metrics.map(m => `<span class="inline-block mr-2 mb-1 px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium">${escHtml(m.label)}：<b>${escHtml(m.value)}</b></span>`).join('') : '当前模型已就绪，可点击开始演示采集更多瞬时读数。' });
          if (pText.length) cards.push({ title: '当前设定参数', tone: 'sky', body: escHtml(pText.join(' ｜ ')) });
          if (formula) cards.push({ title: '核心物理关系', tone: 'emerald', body: escHtml(formula) });
        } else if (mode === 'brain') {
          const snap = typeof window.__getBrainDiagSnapshot === 'function' ? window.__getBrainDiagSnapshot() : null;
          if (!snap || snap.bodies.length === 0) {
            cards.push({ title: '暂无可分析物体', tone: 'amber', body: '画布上还没有小球或滑块。先添加一个物体并设置初速度或轨道，再打开诊断。' });
            lines.push('模式：脑洞模式 | 状态：空场景');
          } else {
            const g = snap.g || 0;
            lines.push(`模式：脑洞模式 | t=${snap.t.toFixed(2)}s | g=${g}m/s² | 物体=${snap.bodies.length} | 圆弧=${snap.arcs.length} | 直线轨=${snap.surfaces.length}`);
            const bodySummary = snap.bodies.map(b => {
              const spd = Math.hypot(b.vx, b.vy);
              return `${b.name}(${b.m}kg, v=${spd.toFixed(2)}m/s, 位置(${b.x.toFixed(1)},${b.y.toFixed(1)}))`;
            }).join('；');
            lines.push('物体状态：' + bodySummary);

            // Real Loop-the-Loop critical check for every arc + primary body
            if (snap.arcs.length > 0 && g > 0) {
              const b = snap.bodies[0];
              const arc = snap.arcs[0];
              const spd = Math.hypot(b.vx, b.vy);
              const yBot = arc.cy + arc.R;
              const yTop = arc.cy - arc.R;
              const hAboveBot = yBot - b.y;
              const ePerKgFromBot = 0.5 * spd * spd + g * hAboveBot;
              const vTopSq = 2 * (ePerKgFromBot - 2 * g * arc.R);
              const isTube = arc.mode === 'tube';
              const vCritTop = isTube ? 0 : Math.sqrt(g * arc.R);
              const hMinRelease = isTube ? 2 * arc.R : 2.5 * arc.R;
              const vMinBot = isTube ? Math.sqrt(4 * g * arc.R) : Math.sqrt(5 * g * arc.R);
              const canPass = isTube ? vTopSq >= 0 : vTopSq >= g * arc.R;
              const vTopPred = vTopSq >= 0 ? Math.sqrt(vTopSq) : 0;
              const eGap = (isTube ? 2 * g * arc.R : 2.5 * g * arc.R) - ePerKgFromBot;
              const hasFric = arc.mu > 0.001 || snap.surfaces.some(s => s.mu > 0.001);

              const verdict = canPass
                ? `✅ 按当前机械能<b>可通过「${escHtml(arc.name)}」最高点</b>（预计最高点速度 <b>${vTopPred.toFixed(2)} m/s</b> ≥ 临界 ${vCritTop.toFixed(2)} m/s）`
                : `⚠️ 按当前机械能<b>无法通过「${escHtml(arc.name)}」最高点</b>（缺能量 <b>${(eGap * b.m).toFixed(2)} J</b>）`;
              const advice = canPass
                ? (hasFric ? '注意：轨道存在摩擦损耗，实际最高点速度会略低于此光滑理论值。' : '光滑条件下可完整绕过最高点。')
                : `光滑理论下：需把底端初速至少提到 <b>${vMinBot.toFixed(2)} m/s</b>，或把释放高度抬到圆环底端上方至少 <b>${hMinRelease.toFixed(2)} m</b>（当前仅 ${hAboveBot.toFixed(2)} m）。`;
              cards.push({
                title: `圆环最高点临界判据（${isTube ? '双壁圆管模型' : '单内壁轨道'} · R=${arc.R.toFixed(2)}m）`,
                tone: canPass ? 'emerald' : 'amber',
                body: `${verdict}<br/>${advice}`
              });
              lines.push(`圆环临界计算(${isTube ? '双壁圆管' : '单内壁'}, R=${arc.R}m)：最低端理论临界初速=${vMinBot.toFixed(2)}m/s，最小释放高度=${hMinRelease.toFixed(2)}m，当前相对底端高度=${hAboveBot.toFixed(2)}m，当前等效机械能/m=${ePerKgFromBot.toFixed(2)}J/kg，${canPass ? '可通过' : '无法通过，差能量' + (eGap * b.m).toFixed(2) + 'J'}`);
            }

            // Real Plank-Block momentum & co-speed check
            const blocks = snap.bodies.filter(b => b.shape === 'block');
            if (blocks.length >= 2) {
              const a = blocks[0], bb = blocks[1];
              const mSum = a.m + bb.m;
              const vCom = (a.m * a.vx + bb.m * bb.vx) / mSum;
              const muRed = (a.m * bb.m) / mSum;
              const qHeat = 0.5 * muRed * (a.vx - bb.vx) ** 2;
              cards.push({
                title: '板块 / 双滑块动量守恒测算（假设地面光滑）',
                tone: 'sky',
                body: `理论共速 <b>v共 = ${vCom.toFixed(2)} m/s</b>；达到共速过程中，若无外力，系统相对滑动最多损耗动能 <b>ΔEk = ${qHeat.toFixed(2)} J</b>。`
              });
              lines.push(`双滑块测算：理论共速=${vCom.toFixed(2)}m/s，最大相对滑动生热=${qHeat.toFixed(2)}J`);
            }

            // Recorded critical events
            if (snap.events && snap.events.length > 0) {
              const evHtml = snap.events.map(ev => `• <b>t=${ev.t.toFixed(2)}s</b>：${escHtml(ev.label)}`).join('<br/>');
              cards.push({ title: '已触发的关键事件', tone: 'violet', body: evHtml });
              lines.push('关键事件：' + snap.events.map(ev => `t=${ev.t.toFixed(2)}s ${ev.label}`).join('；'));
            }

            // If no special model matched, show clean momentum/energy numbers
            if (cards.length === 0) {
              const px = snap.bodies.reduce((s, b) => s + b.m * b.vx, 0);
              const ek = snap.bodies.reduce((s, b) => s + 0.5 * b.m * (b.vx * b.vx + b.vy * b.vy), 0);
              cards.push({
                title: `实时物理量采样 · t=${snap.t.toFixed(2)}s`,
                tone: 'violet',
                body: `水平总动量 <b>pₓ = ${px.toFixed(2)} kg·m/s</b> ｜ 总动能 <b>Eₖ = ${ek.toFixed(2)} J</b><br/>${escHtml(bodySummary)}`
              });
            }
          }
        } else {
          const timeNow = ($id('timeDisplay')?.textContent || '').trim();
          const readouts = Array.from(document.querySelectorAll('#viewLab .tabular')).map(el => el.innerText.replace(/\s+/g, ' ').trim()).filter(s => s && s.length < 80).slice(0, 12);
          lines.push(`模式：普通模式力学实验 | 当前时刻：${timeNow}`);
          if (readouts.length) lines.push(`实时读数：${readouts.join('，')}`);
          cards.push({ title: `普通模式实时采样${timeNow ? ' · ' + timeNow : ''}`, tone: 'violet', body: readouts.length ? escHtml(readouts.join(' ｜ ')) : '点击开始演示或单步微调后重新采样，即可获得精确数值诊断。' });
          cards.push({ title: '对比演示建议', tone: 'emerald', body: '可使用顶部「锁定参照」保留当前参数轨迹，再微调摩擦因数或初速度观察两条轨迹分叉。' });
        }

        lastSnapshotText = lines.join('\n');
        return cards;
      }

      function renderLocalCards(mode) {
        const box = $id('aiLocalDiagBox');
        if (!box) return;
        const cards = collectLocalDiagnostics(mode);
        const toneMap = {
          violet: 'bg-violet-50/70 border-violet-200 text-violet-900',
          sky: 'bg-sky-50/70 border-sky-200 text-sky-900',
          emerald: 'bg-emerald-50/70 border-emerald-200 text-emerald-900',
          amber: 'bg-amber-50/70 border-amber-200 text-amber-900'
        };
        box.innerHTML = cards.map(c => `
          <div class="rounded-lg border p-2.5 ${toneMap[c.tone] || toneMap.violet}">
            <div class="text-[11px] font-bold mb-1">${escHtml(c.title)}</div>
            <div class="text-[11.5px] leading-relaxed">${c.body}</div>
          </div>
        `).join('');
      }

      function openAiDiagModal(forcedMode) {
        activeMode = forcedMode || detectModeFromDOM();
        const badgeMap = { brain: '脑洞模式', extra: '拓展专题', lab: '普通模式' };
        if ($id('aiDiagModeBadge')) $id('aiDiagModeBadge').textContent = badgeMap[activeMode] || '实验室';
        syncCfgStatusUI();
        renderLocalCards(activeMode);
        $id('aiDiagModal').classList.remove('hidden');
      }

      async function askAi(questionText) {
        const cfg = loadAiCfg();
        const resBox = $id('aiResponseBox');
        if (!cfg.apiKey || !cfg.baseUrl || !cfg.model) {
          $id('aiCfgPanel').classList.remove('hidden');
          resBox.classList.remove('hidden');
          resBox.innerHTML = '<div class="text-amber-700 font-medium">尚未填写 API Key。请在上方「AI 设置」中选择 DeepSeek / Kimi / 通义千问 / 智谱 并填入 Key 后重试（也可用上方免 Key 本地定量诊断）。</div>';
          return;
        }
        const q = (questionText || '').trim();
        if (!q) return;

        collectLocalDiagnostics(activeMode);
        const btn = $id('btnAskAi');
        const oldTxt = btn.textContent;
        btn.disabled = true;
        btn.textContent = '思考中…';
        resBox.classList.remove('hidden');
        resBox.innerHTML = '<div class="text-violet-600 animate-pulse">正在结合真实仿真数据向大模型请求解析…</div>';

        const url = cfg.baseUrl.replace(/\/+$/, '') + '/chat/completions';
        try {
          const resp = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + cfg.apiKey
            },
            body: JSON.stringify({
              model: cfg.model,
              temperature: 0.4,
              messages: [
                {
                  role: 'system',
                  content: '你是一位经验丰富的高中物理特级教师，正在配合交互式物理轨迹沙盒进行课堂讲解与仿真诊断。请严格基于下面给出的真实仿真数据回答，不要编造未出现的数值。回答简洁清晰、分点直观，突出物理机制、临界条件与可操作的调参建议。\n\n【当前实时仿真快照】\n' + lastSnapshotText
                },
                { role: 'user', content: q }
              ]
            })
          });
          if (!resp.ok) {
            const errText = await resp.text().catch(() => '');
            throw new Error(`HTTP ${resp.status}: ${errText.slice(0, 180) || resp.statusText}`);
          }
          const data = await resp.json();
          const content = data?.choices?.[0]?.message?.content || '模型未返回文本内容，请检查模型名称是否正确。';
          resBox.innerHTML = formatSimpleMd(content);
        } catch (err) {
          resBox.innerHTML = `<div class="text-rose-600 font-semibold">请求失败：${escHtml(err.message || err)}</div><div class="text-[11px] text-slate-500 mt-1">常见原因：API Key 无效/余额不足、Base URL 或模型名不匹配，或该接口限制浏览器直接跨域请求（CORS）。</div>`;
        } finally {
          btn.disabled = false;
          btn.textContent = oldTxt;
        }
      }

      window.addEventListener('DOMContentLoaded', () => {
        syncCfgStatusUI();
        if ($id('btnBrainAiDiag')) $id('btnBrainAiDiag').addEventListener('click', () => openAiDiagModal('brain'));
        if ($id('btnExtraAiDiag')) $id('btnExtraAiDiag').addEventListener('click', () => openAiDiagModal('extra'));
        if ($id('btnLabAiDiag')) $id('btnLabAiDiag').addEventListener('click', () => openAiDiagModal('lab'));
        if ($id('btnCloseAiDiag')) $id('btnCloseAiDiag').addEventListener('click', () => $id('aiDiagModal').classList.add('hidden'));
        if ($id('aiDiagModal')) $id('aiDiagModal').addEventListener('click', (e) => {
          if (e.target.id === 'aiDiagModal') $id('aiDiagModal').classList.add('hidden');
        });
        if ($id('btnToggleAiCfg')) $id('btnToggleAiCfg').addEventListener('click', () => $id('aiCfgPanel').classList.toggle('hidden'));
        if ($id('btnRefreshAiLocal')) $id('btnRefreshAiLocal').addEventListener('click', () => renderLocalCards(activeMode));

        document.querySelectorAll('[data-ai-preset]').forEach(btn => {
          btn.addEventListener('click', () => {
            const k = btn.dataset.aiPreset;
            const p = AI_PRESETS[k];
            if (!p) return;
            if (p.baseUrl) $id('aiBaseUrlInput').value = p.baseUrl;
            if (p.model) $id('aiModelInput').value = p.model;
            $id('aiPresetBtns').dataset.selected = k;
            document.querySelectorAll('[data-ai-preset]').forEach(b => {
              b.className = b === btn
                ? 'text-[11px] font-bold px-2.5 py-1 rounded-lg border border-violet-500 bg-violet-600 text-white transition'
                : 'text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:border-violet-400 text-slate-700 transition';
            });
          });
        });

        if ($id('btnAiToggleKeyVis')) $id('btnAiToggleKeyVis').addEventListener('click', () => {
          const inp = $id('aiApiKeyInput');
          const show = inp.type === 'password';
          inp.type = show ? 'text' : 'password';
          $id('btnAiToggleKeyVis').textContent = show ? '隐藏' : '显示';
        });

        if ($id('btnSaveAiCfg')) $id('btnSaveAiCfg').addEventListener('click', () => {
          const preset = $id('aiPresetBtns')?.dataset?.selected || loadAiCfg().preset || 'deepseek';
          saveAiCfg({
            preset,
            baseUrl: ($id('aiBaseUrlInput').value || '').trim(),
            model: ($id('aiModelInput').value || '').trim(),
            apiKey: ($id('aiApiKeyInput').value || '').trim()
          });
          $id('aiCfgPanel').classList.add('hidden');
        });

        if ($id('btnClearAiCfg')) $id('btnClearAiCfg').addEventListener('click', () => {
          const cur = loadAiCfg();
          saveAiCfg({ ...cur, apiKey: '' });
        });

        if ($id('btnAskAi')) $id('btnAskAi').addEventListener('click', () => askAi($id('aiQuestionInput').value));
        if ($id('aiQuestionInput')) $id('aiQuestionInput').addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.isComposing) askAi($id('aiQuestionInput').value);
        });
        document.querySelectorAll('[data-ai-quick]').forEach(btn => {
          btn.addEventListener('click', () => {
            $id('aiQuestionInput').value = btn.dataset.aiQuick;
            askAi(btn.dataset.aiQuick);
          });
        });
      });
    })();
