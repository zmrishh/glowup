import { Redirect } from 'expo-router';
import { useGlowUp } from '../context/GlowUpContext';

export default function Root() {
  const { state } = useGlowUp();
  return <Redirect href={state.hasOnboarded ? '/(tabs)' : '/onboarding'} />;
}
