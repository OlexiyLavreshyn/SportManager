export default function BracketView({ rounds }) {
  if (!rounds || rounds.length === 0) {
    return (
      <div className="text-center py-12 text-[var(--muted-foreground)]">
        No bracket data available.
      </div>
    )
  }

  const roundLabels = (total, index) => {
    if (index === total - 1) return 'Final'
    if (index === total - 2) return 'Semifinal'
    if (index === total - 3) return 'Quarterfinal'
    return `Round ${index + 1}`
  }

  return (
    <div className="bracket-container">
      {rounds.map((round, roundIndex) => {
        const matchCount = round.matches.length
        return (
          <div key={roundIndex} className="bracket-round" style={{ flex: '0 0 auto' }}>
            <div className="bracket-round-label">{roundLabels(rounds.length, roundIndex)}</div>
            <div
              className="flex flex-col"
              style={{ gap: `${Math.max(8, 60 / (matchCount || 1))}px` }}
            >
              {round.matches.map((match) => (
                <BracketMatch key={match.id} match={match} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function BracketMatch({ match }) {
  if (match.status === 'BYE') {
    return (
      <div className="bracket-match opacity-50">
        <div className="bracket-team bye">
          <span>{match.team1_name || 'TBD'}</span>
        </div>
        <div className="bracket-team bye">
          <span className="italic">BYE</span>
        </div>
      </div>
    )
  }

  const team1Won = match.winner_team_id && match.winner_team_id === match.team1_id
  const team2Won = match.winner_team_id && match.winner_team_id === match.team2_id

  return (
    <div className="bracket-match">
      <div className={`bracket-team ${team1Won ? 'winner' : ''}`}>
        <span className="truncate max-w-[110px]">{match.team1_name || 'TBD'}</span>
        {match.result && (
          <span className={`bracket-score ${team1Won ? 'winner' : ''}`}>
            {match.result.team1_score}
          </span>
        )}
      </div>
      <div className={`bracket-team ${team2Won ? 'winner' : ''}`}>
        <span className="truncate max-w-[110px]">{match.team2_name || 'TBD'}</span>
        {match.result && (
          <span className={`bracket-score ${team2Won ? 'winner' : ''}`}>
            {match.result.team2_score}
          </span>
        )}
      </div>
    </div>
  )
}
