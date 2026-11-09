# ROV configuration reference

The website ROV uses a blue-faired, black side-plate body based on the user's supplied product photograph, with a six-thruster vectored arrangement informed by:

- Blue Robotics, BlueROV2 assembly guide: https://bluerobotics.com/learn/bluerov2-assembly/
- ArduPilot / ArduSub, Sub Frame Configurations: https://ardupilot.org/sub/docs/sub-frames.html
- Blue Robotics, Heavy configuration comparison: https://bluerobotics.com/introducing-bluerov2-heavy/

Accessed 9 November 2026.

## Configuration

Four horizontal thrusters are mounted fore/aft on both sides, vectored at 45 degrees. Two vertical thrusters are mounted port/starboard near the longitudinal center, outside the top buoyancy blocks. This corresponds to the standard six-motor Vectored concept, not the eight-motor Vectored_6DOF / Heavy configuration.

The six-motor configuration controls surge, sway, heave, yaw and roll; it does not provide independent active pitch control. The visual design places buoyancy above the pressure enclosure and ballast/battery region. Passive stability is suggested by placement, not validated by a buoyancy calculation.

Runtime thruster commands combine body-local translation with yaw contributions from each motor's position and thrust axis. Paired propellers use mirrored blade pitch and opposite rotation. Ducts, mounting brackets, stators and cables are fixed; only the propellers rotate. The previous cage-style thrusters are excluded from the exported body.

## Limits

This is a reference-informed portfolio illustration, not an exact BlueROV2 replica or a validated engineering design. Motion uses damped kinematics rather than a hydrodynamic solver. Thrust curves, buoyancy, motor torque, tether forces and collisions are not simulated. The current reference-based body is in `app/rov-body.tsx` and the thrusters are in `app/rov-thrusters.tsx`; the original Blender source remains preserved and does not include these replacements. The live scene no longer loads the older yellow ROV GLB. The saved Blender stills show the older body.
