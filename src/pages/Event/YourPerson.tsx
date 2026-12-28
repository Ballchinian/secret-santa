import { Eyebrow, FramedCard, GiftBox, Heading, Text } from '@ui';

interface YourPersonProps {
    code: string;
    person: { name: string; hints: string };
}

export function YourPerson({ code, person }: YourPersonProps) {
    return (
        <FramedCard>
            <Eyebrow>Your person</Eyebrow>
            <GiftBox storageKey={`unwrapped-${code}`}>
                <Heading>{person.name}</Heading>
                <Text>{person.hints || "They haven't added any gift hints yet."}</Text>
            </GiftBox>
        </FramedCard>
    );
}
