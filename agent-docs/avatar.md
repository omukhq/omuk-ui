# Avatar

A person, an app or a team as a picture or initials, alone or in a stack.

```ts
import { Avatar, AvatarCount, AvatarStack, avatarColorClass } from '@omuk/ui/avatar';
```

Source: `src/avatar.tsx`. Page: https://ui.omuk.dev/docs/avatar

## People, apps and teams

A person is round; an app and a team are square. Without a picture, a person shows their initials on a colour picked from their userId, so the same person has the same colour everywhere.

```tsx
import { Avatar } from '@omuk/ui/avatar';
import { BoxIcon } from 'lucide-react';

export default function AvatarKinds() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Avatar size="lg" userId="user_ada">
          AL
        </Avatar>
        <span className="text-sm">Ada Lovelace, a person</span>
      </div>
      <div className="flex items-center gap-2">
        <Avatar size="lg" kind="app">
          <BoxIcon strokeWidth={1.5} className="size-4" aria-hidden />
        </Avatar>
        <span className="text-sm">Deploy bot, an app</span>
      </div>
      <div className="flex items-center gap-2">
        <Avatar size="lg" kind="team">
          D
        </Avatar>
        <span className="text-sm">Design, a team</span>
      </div>
    </div>
  );
}
```

## Sizes

16, 24, 32, 40 and 48. The smallest holds one letter: it shows the first of the initials.

```tsx
import { Avatar } from '@omuk/ui/avatar';

export default function AvatarSizes() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="sm" userId="user_grace">
        GH
      </Avatar>
      <Avatar size="md" userId="user_grace">
        GH
      </Avatar>
      <Avatar size="lg" userId="user_grace">
        GH
      </Avatar>
      <Avatar size="xl" userId="user_grace">
        GH
      </Avatar>
      <Avatar size="2xl" userId="user_grace">
        GH
      </Avatar>
    </div>
  );
}
```

## A stack with a count

AvatarStack lays each avatar over the last, with a ring in the page colour between them. AvatarCount ends the stack with how many more there are.

```tsx
import { Avatar, AvatarCount, AvatarStack } from '@omuk/ui/avatar';

const PEOPLE = [
  { id: 'user_ada', name: 'Ada Lovelace', initials: 'AL' },
  { id: 'user_grace', name: 'Grace Hopper', initials: 'GH' },
  { id: 'user_linus', name: 'Linus Torvalds', initials: 'LT' },
  { id: 'user_margaret', name: 'Margaret Hamilton', initials: 'MH' },
  { id: 'user_alan', name: 'Alan Turing', initials: 'AT' },
  { id: 'user_katherine', name: 'Katherine Johnson', initials: 'KJ' },
];

const SHOWN = 3;

export default function AvatarStackExample() {
  const hidden = PEOPLE.length - SHOWN;
  return (
    <div className="flex items-center gap-2">
      <AvatarStack>
        {PEOPLE.slice(0, SHOWN).map((person) => (
          <Avatar
            key={person.id}
            size="lg"
            userId={person.id}
            title={person.name}
          >
            {person.initials}
          </Avatar>
        ))}
        <AvatarCount size="lg" count={hidden} />
      </AvatarStack>
      <span className="text-sm text-muted">
        {PEOPLE.length} people can edit
      </span>
    </div>
  );
}
```

## Props

Avatar, AvatarCount and AvatarStack each take every prop of a <span>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `kind` | `'person' \| 'app' \| 'team'` | `'person'` | Avatar: round for a person; square for an app (on the page colour, with an edge) and a team. |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'` | Avatar and AvatarCount: 16, 24, 32, 40 or 48. Use the same size for every avatar in a stack. |
| `src` | `string \| null` |  | Avatar: a picture. The children (initials, a logo) show when there is none. |
| `userId` | `string \| null` |  | Avatar: a person’s ID. Picks one of six colours for a person without a picture. |
| `color` | `string \| null` |  | Avatar: a team’s colour as saved in its settings. It is data, applied inline, with white text. |
| `count` | `number` |  | AvatarCount, required: how many more people there are. It shows as +3. |

## Notes

- The picture has an empty alt: say who it is in the text beside it, or in a title or a label on the row.
- Without userId, a person’s avatar takes the primary fill. Pass the ID, not the name, so a change of name keeps the colour.
- Show three or four people in a stack, and put the rest in the count.
