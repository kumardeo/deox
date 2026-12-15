// The IIFE build of `pjax-navigate/transitions`: exposes the API on `PJAX.transitions`.
import * as transitions from '../transitions/index';
import { getPjaxGlobal } from './global';

getPjaxGlobal().transitions = transitions;
