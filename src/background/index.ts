import { startDevLink } from './devlink';
import { installUpdateCheck } from './update';

installUpdateCheck();

if (__DEV__) startDevLink();
